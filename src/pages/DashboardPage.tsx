import { useMemo } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Award,
  BookOpen,
  Box,
  CheckCircle2,
  GraduationCap,
  Languages,
  PlaySquare,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { AppState, NavSection } from '../types';
import { ENGLISH_LESSONS } from '../data/englishLessons';
import { CHINESE_LESSONS } from '../data/chineseLessons';
import { MEDIA_ASSETS } from '../constants/media';
import { formatDateVi, formatStudyDuration } from '../utils/format';
import { getTodayKey, isVocabDue } from '../utils/sm2';

interface DashboardPageProps {
  state: AppState;
  onNavigate: (section: NavSection) => void;
  onOpenPlacement: () => void;
  onOpenFlagship: (code: 'E05' | 'Z05') => void;
  onUpdateDailyGoal: (minutes: 15 | 30 | 45 | 60) => void;
  onCompleteDailyChallenge: () => void;
}

export function DashboardPage({
  state,
  onNavigate,
  onOpenPlacement,
  onOpenFlagship,
  onUpdateDailyGoal,
  onCompleteDailyChallenge,
}: DashboardPageProps) {
  const todayKey = getTodayKey();
  const todayLog = state.dailyLogs.find((l) => l.date === todayKey);
  const todayMinutes = todayLog?.minutes ?? 0;
  const totalMinutes = state.dailyLogs.reduce((acc, l) => acc + l.minutes, 0);

  const enCompleted = ENGLISH_LESSONS.filter((l) => state.completedLessonIds.includes(l.id)).length;
  const zhCompleted = CHINESE_LESSONS.filter((l) => state.completedLessonIds.includes(l.id)).length;
  const enPct = Math.round((enCompleted / ENGLISH_LESSONS.length) * 100);
  const zhPct = Math.round((zhCompleted / CHINESE_LESSONS.length) * 100);

  const masteredCount = state.vocab.filter((v) => v.status === 'mastered').length;
  const dueCount = state.vocab.filter((v) => isVocabDue(v)).length;
  const goalPct = Math.min(100, Math.round((todayMinutes / state.settings.dailyGoalMinutes) * 100));

  const weeklyData = useMemo(() => {
    const result: Array<{ day: string; english: number; chinese: number; total: number }> = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = getTodayKey(d);
      const log = state.dailyLogs.find((l) => l.date === key);
      result.push({
        day: d.toLocaleDateString('vi-VN', { weekday: 'short' }),
        english: Math.round(log?.englishMinutes ?? 0),
        chinese: Math.round(log?.chineseMinutes ?? 0),
        total: Math.round(log?.minutes ?? 0),
      });
    }
    return result;
  }, [state.dailyLogs]);

  const recommendedEn = ENGLISH_LESSONS.find((l) => !state.completedLessonIds.includes(l.id)) || ENGLISH_LESSONS[0];
  const recommendedZh = CHINESE_LESSONS.find((l) => !state.completedLessonIds.includes(l.id)) || CHINESE_LESSONS[0];
  const challengeDoneToday = state.dailyChallengeCompletedDate === todayKey;

  return (
    <div className="space-y-10">
      {/* BLUE OCEAN HERO */}
      <section className="relative overflow-hidden rounded-[32px] border border-sky-200/30 bg-[#020B18] text-white ocean-card-glow">
        <img
          src={MEDIA_ASSETS.oceanHeroRays}
          alt="Ánh sáng xuyên qua đại dương sâu xanh thẳm"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-80"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#020B18]/45 via-[#031328]/40 to-[#020B18]/92"
          aria-hidden="true"
        />

        <div className="relative flex min-h-[380px] flex-col items-center justify-between px-6 py-8 text-center sm:px-10 sm:py-10">
          <div className="flex w-full items-center justify-between text-[11px] tracking-widest text-sky-100/75 uppercase">
            <span>Lingo Zero</span>
            <span>{formatDateVi()}</span>
          </div>

          <div className="my-6 max-w-2xl space-y-3">
            <p className="text-xs font-semibold tracking-[0.28em] text-sky-200 uppercase">
              Learn From Zero · EN & 中文
            </p>
            <h2 className="font-display text-5xl font-extrabold tracking-tight text-white ocean-title-glow sm:text-6xl">
              Blue Ocean
            </h2>
            <p className="text-sm leading-relaxed text-sky-100/90 sm:text-base">
              Chào mừng {state.settings.learnerName}. Không gian học Tiếng Anh & Tiếng Trung mất gốc kết hợp từ vựng SM-2, ngữ pháp đầy đủ, phòng thực tế ảo 3D, video bài giảng và thi thử TOEIC / HSK.
            </p>
          </div>

          <div className="flex flex-col items-center gap-4">
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => onOpenFlagship('E05')}
                className="inline-flex items-center gap-2 rounded-full border border-sky-200/60 bg-sky-500/30 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-sky-400/40 ocean-btn-glow whitespace-nowrap"
              >
                <Sparkles className="h-4 w-4 text-sky-200" />
                Bắt đầu từ số 0 (E05 / Z05)
              </button>
              <button
                type="button"
                onClick={onOpenPlacement}
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#020B18]/55 px-5 py-2.5 text-sm font-medium text-sky-50 backdrop-blur-sm transition hover:bg-white/15 whitespace-nowrap"
              >
                <GraduationCap className="h-4 w-4 text-sky-200" />
                Kiểm tra nhanh (10 câu)
              </button>
              <button
                type="button"
                onClick={() => onNavigate('toeic_vocab_vr')}
                className="inline-flex items-center gap-2 rounded-full border border-sky-200/40 bg-sky-900/45 px-4 py-2.5 text-sm font-medium text-sky-50 backdrop-blur-sm transition hover:bg-sky-800/55 whitespace-nowrap"
              >
                <Box className="h-4 w-4 text-sky-200" />
                Phòng VR 3D
              </button>
            </div>
            <a
              href="#ocean-stats"
              aria-label="Cuộn xuống thống kê học tập"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-sky-200/45 bg-sky-400/20 text-white backdrop-blur-xs transition hover:bg-sky-400/35 ocean-btn-glow"
            >
              <ArrowDown className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* STACKED GLASS 01 / 02 / 03 STATS PANEL (mirroring reference layout) */}
      <section id="ocean-stats" className="mx-auto max-w-4xl">
        <div className="mb-2 flex items-center justify-between px-2 text-xs text-slate-500 dark:text-sky-200/65">
          <span>Chỉ số học tập hôm nay</span>
          <span>Mục tiêu {state.settings.dailyGoalMinutes} phút</span>
        </div>

        <div className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 translate-y-2 rotate-[-1.4deg] rounded-[30px] border border-sky-300/30 bg-sky-500/5"
          />
          <div className="relative overflow-hidden rounded-[30px] border border-sky-200/45 bg-[#041830] text-white ocean-card-glow">
            <img
              src={MEDIA_ASSETS.oceanSharks}
              alt="Đàn cá và cá mập bơi trong làn nước xanh thẳm"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover opacity-55"
            />
            <div
              className="absolute inset-0 bg-gradient-to-b from-[#020E20]/50 via-[#031B36]/45 to-[#020E20]/78"
              aria-hidden="true"
            />

            <div className="relative grid grid-cols-1 divide-y divide-sky-200/20 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="flex flex-col items-center justify-center px-6 py-8 text-center">
                <span className="font-display text-4xl font-bold tracking-tight text-white ocean-title-glow tabular-nums">
                  {String(state.streakDays).padStart(2, '0')}
                </span>
                <p className="mt-1.5 text-xs font-medium text-sky-100">Chuỗi ngày học liên tiếp</p>
                <p className="mt-0.5 text-[11px] text-sky-200/75">
                  {state.lastStudyDate === todayKey ? 'Đã giữ chuỗi hôm nay' : 'Học 1 bài để giữ chuỗi'}
                </p>
              </div>

              <div className="flex flex-col items-center justify-center px-6 py-8 text-center">
                <span className="font-display text-4xl font-bold tracking-tight text-white ocean-title-glow tabular-nums">
                  {String(masteredCount).padStart(2, '0')}
                </span>
                <p className="mt-1.5 text-xs font-medium text-sky-100">Từ vựng đã thuộc (SM-2)</p>
                <button
                  type="button"
                  onClick={() => onNavigate('vocabulary')}
                  className="mt-0.5 text-[11px] text-sky-200 underline-offset-2 hover:underline tabular-nums"
                >
                  Cần ôn {dueCount} từ · Tổng {state.vocab.length}
                </button>
              </div>

              <div className="flex flex-col items-center justify-center px-6 py-8 text-center">
                <span className="font-display text-4xl font-bold tracking-tight text-white ocean-title-glow tabular-nums">
                  {goalPct}%
                </span>
                <p className="mt-1.5 text-xs font-medium text-sky-100">Mục tiêu hôm nay</p>
                <p className="mt-0.5 text-[11px] text-sky-200/75 tabular-nums">
                  {Math.round(todayMinutes)}/{state.settings.dailyGoalMinutes}p · Tổng {formatStudyDuration(totalMinutes)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* "A SPACE" 3-CARD TILTED STACK SHOWCASE */}
      <section className="space-y-6 text-center">
        <div>
          <h3 className="font-display text-3xl font-extrabold tracking-tight text-[#0F1E36] dark:text-white dark:ocean-title-glow">
            MỘT KHÔNG GIAN.
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-sky-100/80">
            Học bài bản từ con số 0 — kết hợp hình ảnh, âm thanh, video & thực tế ảo
          </p>
        </div>

        <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 sm:grid-cols-3">
          {[
            {
              num: '01',
              title: 'English & TOEIC',
              desc: `${enCompleted}/${ENGLISH_LESSONS.length} bài A0–TOEIC · Thi thử 200 câu`,
              img: MEDIA_ASSETS.sceneOffice,
              target: 'english' as NavSection,
              tilt: '-rotate-2',
            },
            {
              num: '02',
              title: '中文 & HSK',
              desc: `${zhCompleted}/${CHINESE_LESSONS.length} bài Pinyin–HSK 3.0 · Thi HSK 1–3`,
              img: MEDIA_ASSETS.sceneCafe,
              target: 'hsk' as NavSection,
              tilt: 'rotate-1',
            },
            {
              num: '03',
              title: 'VR 3D & Video',
              desc: '5 phòng thực tế ảo EN/中文 & video bài giảng',
              img: MEDIA_ASSETS.oceanHeroRays,
              target: 'toeic_vocab_vr' as NavSection,
              tilt: 'rotate-2',
            },
          ].map((card) => (
            <button
              key={card.num}
              type="button"
              onClick={() => onNavigate(card.target)}
              className="group relative text-left"
            >
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 rounded-[24px] border border-sky-300/35 transition-transform duration-300 group-hover:rotate-0 ${card.tilt}`}
              />
              <div className="relative flex aspect-square flex-col items-center justify-center overflow-hidden rounded-[24px] border border-sky-200/45 bg-[#04162D] p-5 text-center text-white ocean-card-glow transition-transform duration-300 group-hover:-translate-y-1">
                <img
                  src={card.img}
                  alt={card.title}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover opacity-50 transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-b from-[#031124]/45 via-[#031A36]/55 to-[#020B18]/85"
                  aria-hidden="true"
                />
                <div className="relative space-y-1.5">
                  <h4 className="font-display text-2xl font-bold text-white ocean-title-glow">
                    {card.title}
                  </h4>
                  <p className="text-xs leading-relaxed text-sky-100/85">{card.desc}</p>
                  <p className="pt-2 font-mono text-xs text-sky-300 tabular-nums">{card.num}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* CIRCULAR PILLARS (mirroring the 3 circle badges in reference) */}
      <section className="mx-auto max-w-3xl">
        <div className="mb-4 flex items-center justify-between text-xs text-slate-500 dark:text-sky-200/60">
          <span>Lối vào nhanh</span>
          <span>Song ngữ EN · 中文</span>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {[
            { label: 'Từ vựng & Ngữ pháp', sub: 'Flashcard SM-2 · Công thức', icon: BookOpen, section: 'grammar' as NavSection },
            { label: 'Thi thử TOEIC & HSK', sub: 'Bấm giờ · Chấm điểm thật', icon: Award, section: 'toeic' as NavSection },
            { label: 'Kho Video học tập', sub: 'YouTube & Video offline', icon: PlaySquare, section: 'videos' as NavSection },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => onNavigate(item.section)}
                className="group flex flex-col items-center text-center"
              >
                <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-sky-200/70 bg-gradient-to-br from-sky-100 to-sky-300/80 text-[#021226] shadow-[0_0_26px_-6px_rgba(56,189,248,0.6)] transition-transform group-hover:scale-105 dark:from-sky-50 dark:to-sky-200">
                  <Icon className="h-8 w-8" />
                </div>
                <p className="mt-3 text-sm font-semibold text-[#0F1E36] dark:text-white">{item.label}</p>
                <p className="text-xs text-slate-500 dark:text-sky-200/65">{item.sub}</p>
                <span className="mt-2 rounded-full border border-sky-300/35 bg-sky-500/15 px-3 py-0.5 text-[11px] text-[#0F1E36] dark:text-sky-200">
                  mở ngay
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* DAILY GOAL + DUAL LANGUAGE PROGRESS */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-300/20 dark:bg-[#101C2E]">
          <h3 className="font-display text-base font-semibold text-[#0F1E36] dark:text-white">
            Mục tiêu mỗi ngày
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-sky-200/65">
            Chọn thời lượng phù hợp với lịch trình của bạn
          </p>
          <div className="mt-4 flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-sky-950/70">
            {([15, 30, 45, 60] as const).map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => onUpdateDailyGoal(mins)}
                className={`flex-1 rounded-lg py-2 text-xs font-medium transition-colors tabular-nums ${
                  state.settings.dailyGoalMinutes === mins
                    ? 'bg-white text-[#0F1E36] shadow-xs dark:bg-sky-500/35 dark:text-white'
                    : 'text-slate-600 hover:text-[#0F1E36] dark:text-sky-200/70 dark:hover:text-white'
                }`}
              >
                {mins}p
              </button>
            ))}
          </div>
          <div className="mt-5">
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-sky-100/80 tabular-nums">
              <span>Tiến độ hôm nay</span>
              <span className="font-semibold">{goalPct}%</span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-sky-950">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-300 transition-all duration-300"
                style={{ width: `${goalPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-300/20 dark:bg-[#101C2E]">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-[#0F1E36] dark:text-white">
              English Progress
            </h3>
            <BookOpen className="h-4 w-4 text-[#2563EB] dark:text-sky-300" />
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-sky-200/65">
            {state.settings.englishLevel} · {enCompleted}/{ENGLISH_LESSONS.length} bài học
          </p>
          <p className="mt-4 font-display text-3xl font-bold text-[#0F1E36] dark:text-white tabular-nums">
            {enPct}%
          </p>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-sky-950">
            <div
              className="h-full rounded-full bg-sky-500 transition-all duration-300"
              style={{ width: `${enPct}%` }}
            />
          </div>
          <button
            type="button"
            onClick={() => onNavigate('english')}
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] hover:underline dark:text-sky-300"
          >
            Tiếp tục lộ trình tiếng Anh
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-300/20 dark:bg-[#101C2E]">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-[#0F1E36] dark:text-white">
              Chinese Progress
            </h3>
            <Languages className="h-4 w-4 text-[#7C6DF2] dark:text-cyan-300" />
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-sky-200/65">
            {state.settings.chineseLevel} · {zhCompleted}/{CHINESE_LESSONS.length} bài học
          </p>
          <p className="mt-4 font-display text-3xl font-bold text-[#0F1E36] dark:text-white tabular-nums">
            {zhPct}%
          </p>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-sky-950">
            <div
              className="h-full rounded-full bg-cyan-400 transition-all duration-300"
              style={{ width: `${zhPct}%` }}
            />
          </div>
          <button
            type="button"
            onClick={() => onNavigate('chinese')}
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#7C6DF2] hover:underline dark:text-cyan-300"
          >
            Tiếp tục lộ trình HSK 3.0
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* WEEKLY CHART + DAILY CHALLENGE */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-300/20 dark:bg-[#101C2E] lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-[#0F1E36] dark:text-white">
                Hoạt động học tập 7 ngày gần nhất
              </h3>
              <p className="text-xs text-slate-500 dark:text-sky-200/65">
                Tính từ thời lượng thực tế bạn đã hoàn thành (phút)
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-sky-100/80">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-sky-500" />
                English
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-cyan-300" />
                Chinese
              </span>
            </div>
          </div>
          <div className="mt-5 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(125,211,252,0.16)" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid rgba(125,211,252,0.35)',
                    backgroundColor: '#04162D',
                    color: '#F0F9FF',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="english" name="English (phút)" fill="#0EA5E9" radius={[4, 4, 0, 0]} />
                <Bar dataKey="chinese" name="Chinese (phút)" fill="#67E8F9" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-300/20 dark:bg-[#101C2E]">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-[#0F1E36] dark:text-white">
                Thử thách hôm nay
              </h3>
              <Sparkles className="h-4 w-4 text-cyan-500 dark:text-sky-300" />
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-sky-100/80">
              Hoàn thành 1 bài học ngắn, ôn 5 thẻ từ vựng và thử 1 đề nghe HSK / TOEIC hoặc khám phá 1 phòng VR 3D.
            </p>
            <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600 dark:border-sky-300/15 dark:text-sky-100/80">
              <div className="flex items-center justify-between">
                <span>Ôn từ vựng hôm nay</span>
                <button type="button" onClick={() => onNavigate('vocabulary')} className="font-medium text-[#2563EB] hover:underline dark:text-sky-300">
                  Mở
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span>Thi thử HSK 1–3</span>
                <button type="button" onClick={() => onNavigate('hsk')} className="font-medium text-[#2563EB] hover:underline dark:text-sky-300">
                  Vào phòng
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span>Xem video mất gốc</span>
                <button type="button" onClick={() => onNavigate('videos')} className="font-medium text-[#2563EB] hover:underline dark:text-sky-300">
                  Xem ngay
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onCompleteDailyChallenge}
            disabled={challengeDoneToday}
            className={`mt-6 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
              challengeDoneToday
                ? 'cursor-default bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                : 'bg-[#0F1E36] text-white hover:bg-[#172B4D] dark:bg-sky-500 dark:text-[#020B18] dark:hover:bg-sky-400'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            {challengeDoneToday ? 'Đã hoàn thành thử thách hôm nay' : 'Đánh dấu hoàn thành (+5 phút)'}
          </button>
        </div>
      </section>

      {/* RECOMMENDED LESSONS + RECENT ACTIVITIES */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-300/20 dark:bg-[#101C2E]">
          <h3 className="font-display text-base font-semibold text-[#0F1E36] dark:text-white">
            Bài học gợi ý tiếp theo
          </h3>
          <div className="mt-4 divide-y divide-slate-100 dark:divide-sky-300/10">
            <div className="flex items-center justify-between gap-4 py-3 first:pt-0">
              <div className="min-w-0">
                <p className="text-xs text-slate-500 dark:text-sky-200/65">
                  English · {recommendedEn.level} · {recommendedEn.durationMinutes} phút
                </p>
                <p className="mt-0.5 truncate text-sm font-semibold text-[#0F1E36] dark:text-white">
                  {recommendedEn.titleVi}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('english')}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-[#0F1E36] hover:bg-slate-50 dark:border-sky-300/25 dark:text-sky-100 dark:hover:bg-sky-900/40 whitespace-nowrap shrink-0"
              >
                Vào học
              </button>
            </div>
            <div className="flex items-center justify-between gap-4 py-3 last:pb-0">
              <div className="min-w-0">
                <p className="text-xs text-slate-500 dark:text-sky-200/65">
                  Chinese · {recommendedZh.hskTag} · {recommendedZh.durationMinutes} phút
                </p>
                <p className="mt-0.5 truncate text-sm font-semibold text-[#0F1E36] dark:text-white">
                  {recommendedZh.titleVi}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('chinese')}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-[#0F1E36] hover:bg-slate-50 dark:border-sky-300/25 dark:text-sky-100 dark:hover:bg-sky-900/40 whitespace-nowrap shrink-0"
              >
                Vào học
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-300/20 dark:bg-[#101C2E]">
          <h3 className="font-display text-base font-semibold text-[#0F1E36] dark:text-white">
            Hoạt động gần đây
          </h3>
          {state.activities.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500 dark:text-sky-200/70">
              Chưa có hoạt động nào được ghi nhận. Hãy bắt đầu bài học đầu tiên, xem video hoặc vào phòng 3D VR để theo dõi tiến độ thực tế.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 dark:divide-sky-300/10">
              {state.activities.slice(0, 5).map((act) => (
                <li key={act.id} className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#0F1E36] dark:text-white">
                      {act.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-sky-200/65">
                      {act.language === 'english' ? 'English' : act.language === 'chinese' ? 'Chinese' : 'Chung'} · {act.date}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-slate-600 dark:text-sky-300 tabular-nums whitespace-nowrap">
                    +{act.minutesSpent}p
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* BOTTOM CORAL REEF CTA BANNER (matching reference footer depth) */}
      <section className="relative overflow-hidden rounded-[30px] border border-sky-200/30 bg-[#020B18] px-6 py-12 text-center text-white ocean-card-glow">
        <img
          src={MEDIA_ASSETS.oceanCoralDepth}
          alt="Rạn san hô phát sáng dưới đáy đại dương xanh"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-bottom opacity-80"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#020B18]/85 via-[#021226]/45 to-[#021226]/70"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-xl space-y-3">
          <h3 className="font-display text-3xl font-extrabold tracking-tight text-white ocean-title-glow sm:text-4xl">
            ĐỪNG BỎ LỠ
          </h3>
          <p className="text-sm text-sky-100/90">
            Bắt đầu ngay phiên học hôm nay — chọn phòng thực tế ảo, thi thử HSK hoặc luyện TOEIC 200 câu.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('hsk')}
              className="inline-flex items-center gap-2 rounded-full border border-sky-200/50 bg-sky-500/25 px-5 py-2 text-xs font-semibold text-white backdrop-blur-xs hover:bg-sky-400/35 ocean-btn-glow"
            >
              <GraduationCap className="h-4 w-4" />
              Thi thử HSK 1–3
            </button>
            <button
              type="button"
              onClick={() => onNavigate('toeic')}
              className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#020B18]/50 px-5 py-2 text-xs font-semibold text-sky-50 backdrop-blur-xs hover:bg-white/15"
            >
              <Award className="h-4 w-4" />
              Thi thử TOEIC
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
