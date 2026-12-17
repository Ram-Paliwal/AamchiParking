import { Link } from 'react-router-dom';
import {
  MapPin,
  ShieldCheck,
  Compass,
  QrCode,
  ArrowRight,
  CheckCircle2,
  BarChart3,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { DemoBanner, LanguageSwitcher, ThemeToggle } from '@/components/ui/Controls';

export function LandingPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text-main)]">
      <DemoBanner />

      {/* Navigation */}
      <header className="border-b border-[var(--border-subtle)] bg-[var(--surface)]/90 backdrop-blur sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-[var(--primary)] text-white flex items-center justify-center">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight block leading-none">
                {t('brand')}
              </span>
              <span className="text-[11px] text-[var(--muted-green)]">Nagpur</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <a href="#how-it-works" className="hover:text-[var(--primary)] transition-colors">
              {t('howItWorks')}
            </a>
            <a href="#features" className="hover:text-[var(--primary)] transition-colors">
              {t('features')}
            </a>
            <a href="#verification" className="hover:text-[var(--primary)] transition-colors">
              {t('verification')}
            </a>
            <Link to="/explore" className="hover:text-[var(--primary)] transition-colors">
              {t('exploreParking')}
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle />
            <Link
              to="/auth"
              className="px-3.5 py-2 rounded-lg bg-[var(--primary)] text-white text-xs sm:text-sm font-medium hover:opacity-95 transition-opacity"
            >
              {t('login')}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--soft-sage)] text-xs font-medium text-[var(--primary)]">
            <MapPin className="h-3.5 w-3.5" />
            <span>Nagpur Urban Mobility Initiative</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
            {t('heroTitle')}
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-main)]/80 max-w-2xl leading-relaxed">
            {t('heroSubtitle')}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[var(--primary)] text-white text-sm font-semibold hover:opacity-95 transition-opacity"
            >
              <span>{t('exploreParking')}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/auth"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] text-sm font-semibold hover:bg-[var(--soft-sage)] transition-colors"
            >
              <span>{t('getStarted')}</span>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <div>
                <div className="text-xs uppercase tracking-wider text-[var(--muted-green)] font-semibold">
                  Sadar, Nagpur (Simulated Demo)
                </div>
                <div className="font-semibold text-base mt-0.5">
                  Sadar Residency Side-Lane A
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[var(--soft-sage)] text-[var(--primary)]">
                94% Confidence
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--bg)] p-3.5 border border-[var(--border-subtle)]">
                <div className="text-xs text-[var(--muted-green)]">Car Spaces</div>
                <div className="text-2xl font-bold mt-1">15 / 24</div>
                <div className="text-xs mt-1">₹20 / hr</div>
              </div>
              <div className="rounded-xl bg-[var(--bg)] p-3.5 border border-[var(--border-subtle)]">
                <div className="text-xs text-[var(--muted-green)]">Two-Wheeler</div>
                <div className="text-2xl font-bold mt-1">38 / 60</div>
                <div className="text-xs mt-1">₹10 / hr</div>
              </div>
            </div>
            <div className="text-xs text-[var(--text-main)]/75 flex items-center justify-between pt-1">
              <span>Verified 8 mins ago by Attendant</span>
              <Link to="/zone/11111111-1111-4111-8111-111111111101" className="text-[var(--primary)] font-medium underline">
                View QR Page
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-t border-[var(--border-subtle)] bg-[var(--surface)] py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl font-bold mb-8">{t('howItWorks')}</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                title: 'Search Your Destination',
                desc: 'Enter Sadar, Sitabuldi, Dharampeth, or Civil Lines to view approved side-lane zones.',
              },
              {
                step: '02',
                title: 'Check Trust & Availability',
                desc: 'See live car and two-wheeler counts backed by our 0–100 availability confidence score.',
              },
              {
                step: '03',
                title: 'Navigate & Park Legally',
                desc: 'Open turn-by-turn directions in your map app and park off the main road.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg)] p-6 space-y-2"
              >
                <span className="text-xs font-bold text-[var(--sand)]">{item.step}</span>
                <h3 className="font-semibold text-base">{item.title}</h3>
                <p className="text-sm text-[var(--text-main)]/75">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features & Benefits */}
      <section id="features" className="py-16 max-w-6xl mx-auto px-4 sm:px-6">
        <h2 className="text-2xl font-bold mb-8">{t('features')}</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: <Compass className="h-5 w-5 text-[var(--primary)]" />,
              title: 'Smart Recommendations',
              desc: 'Deterministic scoring across availability, proximity, confidence, and affordability.',
            },
            {
              icon: <ShieldCheck className="h-5 w-5 text-[var(--primary)]" />,
              title: 'Parking Trust System',
              desc: 'Stale data is clearly flagged unverified instead of misleading drivers.',
            },
            {
              icon: <QrCode className="h-5 w-5 text-[var(--primary)]" />,
              title: 'QR Zone Discovery',
              desc: 'Scan lane signboards to view live capacity and rates without logging in.',
            },
            {
              icon: <BarChart3 className="h-5 w-5 text-[var(--primary)]" />,
              title: 'NMC Oversight',
              desc: 'Authorized NMC admins approve zones, assign attendants, and track roadside impact.',
            },
          ].map((f) => (
            <div
              key={f.title}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 space-y-2.5"
            >
              {f.icon}
              <h3 className="font-semibold text-sm">{f.title}</h3>
              <p className="text-xs text-[var(--text-main)]/75 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Verification & Impact */}
      <section id="verification" className="border-t border-[var(--border-subtle)] bg-[var(--surface)] py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid md:grid-cols-2 gap-8">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg)] p-6 space-y-3">
            <h3 className="text-lg font-bold">{t('verification')}</h3>
            <p className="text-sm text-[var(--text-main)]/80">
              Every parking zone displays a transparent 0–100 confidence score computed from:
            </p>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[var(--muted-green)]" />
                <span>Update recency (40%)</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[var(--muted-green)]" />
                <span>Attendant / Admin verification quality (35%)</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[var(--muted-green)]" />
                <span>Historical consistency (25%)</span>
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg)] p-6 space-y-3">
            <h3 className="text-lg font-bold">{t('impact')}</h3>
            <p className="text-sm text-[var(--text-main)]/80">
              By shifting vehicles from main-road shoulders into NMC-approved side lanes, AamchiParking
              helps reduce double-parking bottlenecks and cruising time across Nagpur’s commercial hubs.
            </p>
            <p className="text-xs text-[var(--muted-green)]">
              Note: Demo zones and roadside observations in this MVP are clearly labelled as simulated data.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--surface)] py-8 mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-main)]/70">
          <div>© {new Date().getFullYear()} AamchiParking — Nagpur Smart Side-Lane Parking</div>
          <div className="flex items-center gap-4">
            <Link to="/explore" className="hover:underline">Explore Map</Link>
            <Link to="/auth" className="hover:underline">Sign In</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
