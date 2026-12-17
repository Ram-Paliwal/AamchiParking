import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X, MapPin } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { DemoBanner, LanguageSwitcher, ThemeToggle } from '@/components/ui/Controls';
import { useTranslation } from 'react-i18next';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

interface DashboardLayoutProps {
  title: string;
  roleLabel: string;
  navItems: NavItem[];
  activeTab: string;
  onTabChange: (id: string) => void;
  children: React.ReactNode;
}

export function DashboardLayout({
  title,
  roleLabel,
  navItems,
  activeTab,
  onTabChange,
  children,
}: DashboardLayoutProps) {
  const { profile, signOut } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text-main)]">
      <DemoBanner />
      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:w-64 lg:flex-col border-r border-[var(--border-subtle)] bg-[var(--surface)]">
          <div className="flex items-center gap-2.5 px-5 py-4 border-b border-[var(--border-subtle)]">
            <div className="h-8 w-8 rounded-lg bg-[var(--primary)] text-white flex items-center justify-center">
              <MapPin className="h-4 w-4" />
            </div>
            <div>
              <Link to="/" className="font-bold text-sm tracking-tight block">
                {t('brand')}
              </Link>
              <span className="text-[11px] text-[var(--muted-green)] font-medium uppercase tracking-wider">
                {roleLabel}
              </span>
            </div>
          </div>

          <nav className="flex-1 p-3 space-y-1">
            {navItems.map((item) => {
              const active = item.id === activeTab;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--primary)] text-white'
                      : 'text-[var(--text-main)] hover:bg-[var(--soft-sage)]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="p-4 border-t border-[var(--border-subtle)] space-y-3">
            <div className="text-xs">
              <div className="font-semibold truncate">{profile?.full_name}</div>
              <div className="text-[var(--muted-green)] capitalize">{profile?.role}</div>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-[var(--border-subtle)] text-xs font-medium hover:bg-[var(--soft-sage)] transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{t('logout')}</span>
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/40"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="relative w-64 max-w-[80vw] bg-[var(--surface)] h-full flex flex-col border-r border-[var(--border-subtle)] z-10">
              <div className="flex items-center justify-between px-4 py-4 border-b border-[var(--border-subtle)]">
                <span className="font-bold text-sm">{t('brand')}</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-1 rounded-md hover:bg-[var(--soft-sage)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                  const active = item.id === activeTab;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onTabChange(item.id);
                        setMobileOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                        active
                          ? 'bg-[var(--primary)] text-white'
                          : 'hover:bg-[var(--soft-sage)]'
                      }`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
              <div className="p-4 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-[var(--border-subtle)] text-xs font-medium"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{t('logout')}</span>
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 border-b border-[var(--border-subtle)] bg-[var(--surface)] px-4 lg:px-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-1.5 rounded-lg border border-[var(--border-subtle)]"
                aria-label="Open menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <h1 className="text-base font-semibold truncate">{title}</h1>
            </div>
            <div className="flex items-center gap-2">
              <LanguageSwitcher />
              <ThemeToggle />
            </div>
          </header>

          <main className="flex-1 p-4 lg:p-6 overflow-y-auto">{children}</main>
        </div>
      </div>
    </div>
  );
}
