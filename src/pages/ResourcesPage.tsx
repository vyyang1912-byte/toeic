import { useMemo, useState } from 'react';
import { ExternalLink, Headphones, Search, Subtitles } from 'lucide-react';
import { EnrichedResourceItem, FREE_RESOURCES } from '../data/resourcesData';

type LangFilter = 'ALL' | EnrichedResourceItem['language'];
type CostFilter = 'ALL' | 'Miễn phí toàn bộ' | 'Miễn phí một phần';

export function ResourcesPage() {
  const [langFilter, setLangFilter] = useState<LangFilter>('ALL');
  const [costFilter, setCostFilter] = useState<CostFilter>('ALL');
  const [onlyAudio, setOnlyAudio] = useState(false);
  const [onlySubtitle, setOnlySubtitle] = useState(false);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FREE_RESOURCES.filter((r) => {
      if (langFilter !== 'ALL' && r.language !== langFilter) return false;
      if (costFilter !== 'ALL' && r.costType !== costFilter) return false;
      if (onlyAudio && !r.hasAudio) return false;
      if (onlySubtitle && !r.hasSubtitle) return false;
      if (q) {
        const hay = `${r.name} ${r.category} ${r.descriptionVi} ${r.levelTag} ${r.skillTag}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [langFilter, costFilter, onlyAudio, onlySubtitle, search]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-300/20 dark:bg-[#101C2E]">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0F1E36] dark:text-white">
              Kho Tài Nguyên Miễn Phí (Mục 07)
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-sky-100/80">
              Mọi nguồn đều ghi rõ chi phí, có âm thanh/phụ đề hay không, kèm <strong>nhiệm vụ trước và sau khi mở</strong>.
            </p>
          </div>
          <span className="text-xs text-slate-500 dark:text-sky-200/70 tabular-nums">
            Hiển thị {filtered.length}/{FREE_RESOURCES.length} nguồn
          </span>
        </div>

        {/* Filters */}
        <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 dark:border-sky-300/15">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['ALL', 'English', 'Chinese', 'TOEIC', 'HSK', 'VR & Audio'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setLangFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                  langFilter === tab
                    ? 'bg-[#0F1E36] text-white dark:bg-sky-500 dark:text-[#020B18]'
                    : 'bg-slate-100 text-slate-600 hover:text-[#0F1E36] dark:bg-sky-950/60 dark:text-sky-200'
                }`}
              >
                {tab === 'ALL' ? 'Tất cả' : tab}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm nguồn, kỹ năng, mức (VD: HSK, Pinyin, A1)..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-xs text-[#0F1E36] dark:border-sky-300/25 dark:bg-sky-950/40 dark:text-white"
              />
            </div>

            <select
              aria-label="Lọc theo chi phí"
              value={costFilter}
              onChange={(e) => setCostFilter(e.target.value as CostFilter)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#0F1E36] dark:border-sky-300/25 dark:bg-sky-950/60 dark:text-white"
            >
              <option value="ALL">Mọi mức phí</option>
              <option value="Miễn phí toàn bộ">Miễn phí toàn bộ</option>
              <option value="Miễn phí một phần">Miễn phí một phần</option>
            </select>

            <button
              type="button"
              onClick={() => setOnlyAudio((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium ${
                onlyAudio
                  ? 'border-[#2563EB] bg-blue-50 text-[#0F1E36] dark:border-sky-300 dark:bg-sky-500/25 dark:text-white'
                  : 'border-slate-200 text-slate-600 dark:border-sky-300/20 dark:text-sky-200'
              }`}
            >
              <Headphones className="h-3.5 w-3.5" /> Có âm thanh
            </button>

            <button
              type="button"
              onClick={() => setOnlySubtitle((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium ${
                onlySubtitle
                  ? 'border-[#2563EB] bg-blue-50 text-[#0F1E36] dark:border-sky-300 dark:bg-sky-500/25 dark:text-white'
                  : 'border-slate-200 text-slate-600 dark:border-sky-300/20 dark:text-sky-200'
              }`}
            >
              <Subtitles className="h-3.5 w-3.5" /> Có phụ đề
            </button>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-sky-300/20 dark:bg-[#101C2E] dark:text-sky-200/75">
          Không tìm thấy tài nguyên khớp bộ lọc. Hãy thử bỏ bớt điều kiện lọc.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((res) => (
            <article
              key={res.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#2563EB] dark:border-sky-300/20 dark:bg-[#101C2E]"
            >
              <div>
                <p className="text-[11px] font-medium text-sky-700 dark:text-sky-300">
                  {res.language} · {res.levelTag} · {res.skillTag}
                </p>
                <h3 className="mt-1.5 font-display text-base font-semibold text-[#0F1E36] dark:text-white">
                  {res.name}
                </h3>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-sky-200/70">
                  {res.costType} · {res.durationHint}
                  {res.hasAudio ? ' · Có audio' : ''}
                  {res.hasSubtitle ? ' · Có phụ đề' : ''}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-sky-100/85">
                  {res.descriptionVi}
                </p>

                <div className="mt-3.5 space-y-1.5 rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-xs dark:border-sky-300/15 dark:bg-sky-950/35">
                  <p className="text-slate-700 dark:text-sky-100">
                    <strong>Trước khi mở:</strong> {res.preTaskVi}
                  </p>
                  <p className="text-slate-700 dark:text-sky-100">
                    <strong>Sau khi mở:</strong> {res.postTaskVi}
                  </p>
                </div>
              </div>

              <a
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-medium text-[#2563EB] hover:underline dark:border-sky-300/15 dark:text-sky-300"
              >
                <span className="truncate">{res.url.replace(/^https?:\/\//, '')}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
