import { useState } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Languages,
  Layers,
  BookText,
  HelpCircle,
  Mic,
  PenTool,
  Bot,
  Award,
  Library,
  BarChart3,
  Settings,
  Menu,
  X,
  Sun,
  Moon,
  Flame,
  Box,
  GraduationCap,
  PlaySquare,
  Sparkles,
} from 'lucide-react';
import { NavSection } from '../types';

export const NAV_ITEMS: Array<{ id: NavSection; label: string; icon: React.ComponentType<{ className?: string }>; group: string }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Chính' },
  { id: 'flagship', label: 'E05 / Z05 · Quán Cà Phê', icon: Sparkles, group: 'Lộ trình' },
  { id: 'english', label: 'English Learning', icon: BookOpen, group: 'Lộ trình' },
  { id: 'chinese', label: 'Chinese Learning', icon: Languages, group: 'Lộ trình' },
  { id: 'vocabulary', label: 'Vocabulary', icon: Layers, group: 'Kiến thức' },
  { id: 'grammar', label: 'Grammar', icon: BookText, group: 'Kiến thức' },
  { id: 'videos', label: 'Video Library', icon: PlaySquare, group: 'Kiến thức' },
  { id: 'quiz', label: 'Daily Quiz', icon: HelpCircle, group: 'Luyện tập' },
  { id: 'speaking', label: 'Speaking Room', icon: Mic, group: 'Luyện tập' },
  { id: 'writing', label: 'Writing Room', icon: PenTool, group: 'Luyện tập' },
  { id: 'toeic_vocab_vr', label: 'VR Room (EN · 中文)', icon: Box, group: 'Trợ lý & Thi' },
  { id: 'toeic', label: 'TOEIC Exam Room', icon: Award, group: 'Trợ lý & Thi' },
  { id: 'hsk', label: 'HSK Exam Room', icon: GraduationCap, group: 'Trợ lý & Thi' },
  { id: 'tutor', label: 'AI Language Tutor', icon: Bot, group: 'Trợ lý & Thi' },
  { id: 'resources', label: 'Free Resource Library', icon: Library, group: 'Tài nguyên' },
  { id: 'progress', label: 'My Progress', icon: BarChart3, group: 'Cá nhân' },
  { id: 'settings', label: 'Settings', icon: Settings, group: 'Cá nhân' },
];

interface LayoutProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  streakDays: number;
  todayMinutes: number;
  dailyGoalMinutes: number;
  children: React.ReactNode;
}

export function Layout({
  activeSection,
  onSelectSection,
  theme,
  onToggleTheme,
  streakDays,
  todayMinutes,
  dailyGoalMinutes,
  children,
}: LayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentItem = NAV_ITEMS.find((item) => item.id === activeSection) || NAV_ITEMS[0];

  const handleNavClick = (id: NavSection) => {
    onSelectSection(id);
    setMobileOpen(false);
  };

  const renderNavList = () => {
    const groups = Array.from(new Set(NAV_ITEMS.map((item) => item.group)));
    return (
      <nav aria-label="Điều hướng chính" className="flex-1 overflow-y-auto px-3 py-4">
        {groups.map((groupName) => (
          <div key={groupName} className="mb-5 last:mb-0">
            <p className="mb-1.5 px-3 text-[11px] font-medium tracking-wide text-slate-400 dark:text-sky-200/45">
              {groupName}
            </p>
            <ul className="space-y-0.5">
              {NAV_ITEMS.filter((item) => item.group === groupName).map((item) => {
                const Icon = item.icon;
                const active = item.id === activeSection;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium transition-all whitespace-nowrap ${
                        active
                          ? 'bg-[#0F1E36] text-white dark:border dark:border-sky-300/35 dark:bg-sky-500/20 dark:text-sky-50 dark:shadow-[0_0_20px_-8px_rgba(56,189,248,0.65)]'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F1E36] dark:text-sky-100/70 dark:hover:bg-sky-900/30 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    );
  };

  return (
    <div className="flex min-h-screen bg-[#F0F7FF] text-[#0F1E36] dark:ocean-canvas-bg dark:text-sky-50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-sky-300/15 dark:bg-[#020E1E]/85 dark:backdrop-blur-md lg:flex lg:sticky lg:top-0 lg:h-screen">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-5 dark:border-sky-300/15">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F1E36] text-sm font-bold text-white dark:border dark:border-sky-300/40 dark:bg-gradient-to-br dark:from-sky-400/40 dark:to-blue-700/60 dark:text-sky-50 dark:shadow-[0_0_18px_-4px_rgba(56,189,248,0.65)]">
            LZ
          </div>
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className="text-left font-display text-base font-bold tracking-tight text-[#0F1E36] dark:text-white whitespace-nowrap shrink-0"
          >
            LINGO ZERO
          </button>
        </div>
        {renderNavList()}
        <div className="border-t border-slate-200 p-4 dark:border-sky-300/15">
          <p className="text-xs text-slate-500 dark:text-sky-200/55">
            Learn from Zero. Grow Every Day.
          </p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#020B18]/75 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative flex w-72 max-w-[85vw] flex-col bg-white shadow-2xl dark:border-r dark:border-sky-300/20 dark:bg-[#031226]">
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-sky-300/15">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F1E36] text-sm font-bold text-white dark:border dark:border-sky-300/40 dark:bg-sky-500/30">
                  LZ
                </div>
                <span className="font-display text-base font-bold tracking-tight text-[#0F1E36] dark:text-white">
                  LINGO ZERO
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Đóng menu"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-sky-200 dark:hover:bg-sky-900/40"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNavList()}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md dark:border-sky-300/15 dark:bg-[#020D1C]/75 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Mở menu điều hướng"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-sky-100 dark:hover:bg-sky-900/40 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden text-slate-400 dark:text-sky-200/45 sm:inline">LINGO ZERO</span>
              <span className="hidden text-slate-300 dark:text-sky-200/30 sm:inline">/</span>
              <h1 className="truncate font-display text-base font-semibold text-[#0F1E36] dark:text-white">
                {currentItem.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="hidden items-center gap-3 text-xs text-slate-600 dark:text-sky-100/80 sm:flex tabular-nums whitespace-nowrap">
              <span className="inline-flex items-center gap-1">
                <Flame className="h-3.5 w-3.5 text-cyan-500 dark:text-sky-300" />
                {streakDays} ngày
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-sky-300/30">·</span>
              <span>
                Hôm nay {Math.round(todayMinutes)}/{dailyGoalMinutes} phút
              </span>
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện Blue Ocean tối'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-sky-300/25 dark:bg-sky-950/60 dark:text-sky-200 dark:hover:bg-sky-900/60"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
