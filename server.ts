import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_MODEL = 'gemini-helium';

function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return false;
  if (key === 'MY_GEMINI_API_KEY') return false;
  return key.length > 8;
}

function getGeminiClient(): GoogleGenAI | null {
  if (!isGeminiConfigured()) return null;
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function getErrorPayload(err: unknown): { status: number; message: string } {
  const e = err as { status?: number; code?: number; message?: string };
  const status = typeof e?.status === 'number' ? e.status : typeof e?.code === 'number' ? e.code : 500;
  const raw = typeof e?.message === 'string' ? e.message : 'Unexpected server error while contacting Gemini API.';
  if (status === 400 || status === 403 || raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED')) {
    return {
      status: status === 403 ? 403 : 400,
      message: 'API key Gemini không hợp lệ hoặc thiếu quyền truy cập. Vui lòng kiểm tra cấu hình trong mục Settings > Secrets.',
    };
  }
  if (status === 429 || raw.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Hạn mức Gemini API tạm thời đã hết (429). Vui lòng thử lại sau hoặc kiểm tra gói API key trong Settings > Secrets.',
    };
  }
  return { status: status >= 400 && status < 600 ? status : 500, message: raw };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/ai/status', (_req, res) => {
    res.json({
      available: isGeminiConfigured(),
      model: isGeminiConfigured() ? GEMINI_MODEL : null,
      reason: isGeminiConfigured()
        ? null
        : 'GEMINI_API_KEY chưa được cấu hình trên máy chủ. Toàn bộ bài học, từ vựng, ngữ pháp, quiz và phòng TOEIC vẫn hoạt động bình thường.',
    });
  });

  app.post('/api/ai/tutor', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Tính năng AI Language Tutor chưa sẵn sàng vì GEMINI_API_KEY chưa được thiết lập trên máy chủ. Bạn vẫn có thể sử dụng đầy đủ bài học, từ vựng, ngữ pháp, quiz và phòng luyện TOEIC.',
      });
      return;
    }

    const body = req.body as {
      messages?: Array<{ role: 'user' | 'assistant'; content: string }>;
      targetLanguage?: 'english' | 'chinese' | 'both';
      englishLevel?: string;
      chineseLevel?: string;
    };

    const messages = Array.isArray(body?.messages) ? body.messages : [];
    const lastMessage = messages[messages.length - 1]?.content?.trim();
    if (!lastMessage) {
      res.status(400).json({ error: 'Nội dung câu hỏi không được để trống.' });
      return;
    }

    const langLabel =
      body.targetLanguage === 'english'
        ? 'Tiếng Anh (English)'
        : body.targetLanguage === 'chinese'
          ? 'Tiếng Trung phổ thông (HSK 3.0, chữ Giản thể & Pinyin)'
          : 'Tiếng Anh và Tiếng Trung phổ thông (HSK 3.0)';

    const systemInstruction = [
      'Bạn là gia sư ngôn ngữ thân thiện của ứng dụng LINGO ZERO dành cho người Việt mới bắt đầu.',
      `Ngôn ngữ đang tập trung: ${langLabel}.`,
      `Trình độ hiện tại của học viên: Tiếng Anh ${body.englishLevel || 'A0'}, Tiếng Trung ${body.chineseLevel || 'HSK 3.0 Level 1'}.`,
      'Nguyên tắc bắt buộc:',
      '1. Luôn giải thích rõ ràng bằng tiếng Việt tự nhiên, dễ hiểu, tránh thuật ngữ hàn lâm quá mức cho người mới.',
      '2. Khi dạy tiếng Trung: dùng chữ Giản thể, luôn kèm Pinyin có dấu thanh điệu và nghĩa tiếng Việt.',
      '3. Khi dạy tiếng Anh: kèm phiên âm IPA chuẩn và nghĩa tiếng Việt khi hữu ích.',
      '4. Luôn đưa ví dụ ngắn, thực tế kèm bản dịch tiếng Việt.',
      '5. Không bịa đặt quy tắc ngữ pháp hoặc cách phát âm. Nếu một điểm có ngoại lệ hoặc chưa chắc chắn, nói rõ.',
      '6. Trình bày gọn gàng theo từng đoạn/mục rõ ràng, không quá dài dòng.',
    ].join('\n');

    try {
      const conversationText = messages
        .slice(-10)
        .map((m) => `${m.role === 'user' ? 'Học viên' : 'Gia sư'}: ${String(m.content || '').slice(0, 2000)}`)
        .join('\n\n');

      const interaction = await ai.interactions.create({
        model: GEMINI_MODEL,
        input: conversationText,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'Không nhận được phản hồi văn bản từ Gemini API.' });
        return;
      }

      res.json({ reply });
    } catch (err) {
      const payload = getErrorPayload(err);
      res.status(payload.status).json({ error: payload.message });
    }
  });

  app.post('/api/ai/writing-feedback', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Tính năng chấm bài viết AI chưa khả dụng vì GEMINI_API_KEY chưa được cấu hình trên máy chủ. Bạn vẫn có thể lưu bản nháp, xem đáp án mẫu và hướng dẫn ngữ pháp.',
      });
      return;
    }

    const body = req.body as {
      text?: string;
      language?: 'english' | 'chinese';
      prompt?: string;
      level?: string;
    };

    const text = body?.text?.trim();
    if (!text) {
      res.status(400).json({ error: 'Vui lòng nhập nội dung bài viết trước khi gửi đánh giá.' });
      return;
    }

    const isZh = body.language === 'chinese';
    const systemInstruction = [
      'Bạn là giáo viên ngôn ngữ chấm bài viết cho người Việt học ngoại ngữ trong LINGO ZERO.',
      `Ngôn ngữ bài viết: ${isZh ? 'Tiếng Trung Giản thể (HSK 3.0)' : 'Tiếng Anh'}.`,
      `Trình độ mục tiêu: ${body.level || (isZh ? 'HSK 3.0 Level 1' : 'A0-A1')}.`,
      'Hãy trả về đúng JSON theo schema yêu cầu. Mọi giải thích đều bằng tiếng Việt rõ ràng, khuyến khích người học và chính xác. Không bịa lỗi nếu câu đã đúng.',
    ].join('\n');

    const promptInput = [
      body.prompt ? `Đề bài: ${body.prompt.slice(0, 600)}` : 'Bài viết tự do',
      `Bài làm của học viên:\n${text.slice(0, 3000)}`,
    ].join('\n\n');

    try {
      const interaction = await ai.interactions.create({
        model: GEMINI_MODEL,
        input: promptInput,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              original: { type: 'string' },
              corrected: { type: 'string' },
              explanationVi: { type: 'string' },
              grammarMistakes: {
                type: 'array',
                items: { type: 'string' },
              },
              vocabularySuggestions: {
                type: 'array',
                items: { type: 'string' },
              },
              naturalVersion: { type: 'string' },
              estimatedLevel: { type: 'string' },
            },
            required: [
              'original',
              'corrected',
              'explanationVi',
              'grammarMistakes',
              'vocabularySuggestions',
              'naturalVersion',
              'estimatedLevel',
            ],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({ error: 'Phản hồi chấm bài từ AI bị trống.' });
        return;
      }

      const parsed = JSON.parse(raw);
      res.json({ feedback: parsed });
    } catch (err) {
      const payload = getErrorPayload(err);
      res.status(payload.status).json({ error: payload.message });
    }
  });

  app.post('/api/ai/speaking-feedback', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Phản hồi hội thoại AI chưa khả dụng vì GEMINI_API_KEY chưa được cấu hình. Bạn vẫn có thể luyện nghe-lặp lại, shadowing và ghi âm bằng trình duyệt.',
      });
      return;
    }

    const body = req.body as {
      transcript?: string;
      scenario?: string;
      language?: 'english' | 'chinese';
      level?: string;
    };

    const transcript = body?.transcript?.trim();
    if (!transcript) {
      res.status(400).json({ error: 'Chưa có nội dung nói để phản hồi.' });
      return;
    }

    const isZh = body.language === 'chinese';
    const systemInstruction = [
      'Bạn là bạn luyện giao tiếp thân thiện của LINGO ZERO cho người Việt.',
      `Ngôn ngữ luyện tập: ${isZh ? 'Tiếng Trung phổ thông (kèm Pinyin)' : 'Tiếng Anh'}.`,
      `Trình độ: ${body.level || (isZh ? 'HSK 3.0 Level 1' : 'A0-A1')}.`,
      'Lưu ý quan trọng: Chỉ nhận xét về nội dung, từ vựng và cấu trúc câu dựa trên văn bản chép lời (transcript). KHÔNG khẳng định hay chấm điểm độ chuẩn xác phát âm/âm sắc vì bạn không nghe được âm thanh gốc.',
      'Hãy trả lời theo cấu trúc ngắn gọn: (1) Phản hồi tự nhiên trong tình huống, (2) Gợi ý diễn đạt tự nhiên hơn, (3) Giải thích ngắn bằng tiếng Việt.',
    ].join('\n');

    try {
      const interaction = await ai.interactions.create({
        model: GEMINI_MODEL,
        input: `Tình huống: ${(body.scenario || 'Luyện nói tự do').slice(0, 400)}\nNội dung chép lời của học viên: ${transcript.slice(0, 1500)}`,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'Không nhận được phản hồi từ AI.' });
        return;
      }

      res.json({ reply });
    } catch (err) {
      const payload = getErrorPayload(err);
      res.status(payload.status).json({ error: payload.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LINGO ZERO server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
