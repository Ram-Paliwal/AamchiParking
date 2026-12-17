import { Globe, Moon, Sun, AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import type { LanguageCode } from '@/types/parking';

export function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const changeLang = (lang: LanguageCode) => {
    i18n.changeLanguage(lang);
    localStorage.setItem('aamchi_lang', lang);
  };

  return (
    <div className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-2 py-1 text-xs">
      <Globe className="h-3.5 w-3.5 text-[var(--muted-green)]" />
      <select
        aria-label="Language"
        value={i18n.language}
        onChange={(e) => changeLang(e.target.value as LanguageCode)}
        className="bg-transparent font-medium text-[var(--text-main)] outline-none cursor-pointer"
      >
        <option value="en" className="bg-[var(--surface)]">EN</option>
        <option value="mr" className="bg-[var(--surface)]">मराठी</option>
        <option value="hi" className="bg-[var(--surface)]">हिंदी</option>
      </select>
    </div>
  );
}

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle dark mode"
      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--text-main)] hover:bg-[var(--soft-sage)] transition-colors cursor-pointer"
    >
      {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}

export function DemoBanner() {
  const { isDemoMode } = useAuth();
  const { t } = useTranslation();
  if (!isDemoMode) return null;

  return (
    <div className="border-b border-[var(--sand)]/40 bg-[var(--sand)]/15 px-4 py-1.5 text-xs text-[var(--text-main)] flex items-center justify-center gap-2">
      <AlertCircle className="h-3.5 w-3.5 text-[var(--sand)] shrink-0" />
      <span>{t('demoModeBanner')}</span>
    </div>
  );
}
