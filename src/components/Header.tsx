import { Menu, X, Sparkles } from 'lucide-react';
import { useState, useEffect } from 'react';
import type { Lang } from '../types/schema';
import { I18N } from '../scripts/i18n';
import almaLogo from '../assets/images/alma-logo.jpg';

export type PageId = 'home' | 'programs' | 'community' | 'dashboard' | 'about';

interface HeaderProps {
  lang: Lang;
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  onOpenAssistant: () => void;
}

export function Header({
  lang,
  activePage,
  onNavigate,
  onOpenAssistant,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const t = I18N[lang];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems: Array<{ id: PageId; label: string }> = [
    { id: 'home', label: t.nav.home },
    { id: 'programs', label: t.nav.programs },
    { id: 'community', label: t.nav.community },
    { id: 'dashboard', label: t.nav.dashboard },
    { id: 'about', label: t.nav.about },
  ];

  const handleNav = (id: PageId) => {
    onNavigate(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header
      className={`sticky top-0 ${mobileMenuOpen ? 'z-[60]' : 'z-40'} bg-white/95 backdrop-blur-md border-b border-slate-200 header-glass ${
        scrolled ? 'header-scrolled' : ''
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 min-h-16 py-2 flex items-center justify-between gap-2 sm:gap-4">
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="min-w-0 text-sm sm:text-lg font-bold tracking-tight text-blue-950 hover:text-blue-700 transition-colors shrink flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-blue-600 rounded-md px-1"
        >
          <img
            src={almaLogo}
            alt="ALMA"
            className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-md object-cover"
          />
        </button>

        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary Navigation">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`nav-link-fx py-1 text-sm font-medium whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-600 rounded ${
                  isActive
                    ? 'text-blue-800 font-semibold nav-link-active'
                    : 'text-slate-600 hover:text-blue-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAssistant}
            aria-label={t.aiAssistantBtn}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-900 hover:bg-blue-800 hover:-translate-y-0.5 text-white text-sm font-medium transition-all whitespace-nowrap shrink-0 shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <Sparkles className="w-4 h-4" />
            <span className="hidden min-[380px]:inline">{t.aiAssistantBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle Menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav"
            className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-blue-50 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div id="mobile-nav" className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-900'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
