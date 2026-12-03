import { ExternalLink, Mail, MapPin, ShieldCheck, ArrowUpRight } from 'lucide-react';
import type { Lang } from '../types/schema';
import almaLogo from '../assets/images/alma-logo.jpg';
import { I18N } from '../scripts/i18n';
import type { PageId } from './Header';

interface FooterProps {
  lang: Lang;
  universitiesCount: number;
  programsCount: number;
  showBrandName: boolean;
  onNavigate: (page: PageId) => void;
}

export function Footer({
  lang,
  universitiesCount,
  programsCount,
  showBrandName,
  onNavigate,
}: FooterProps) {
  const t = I18N[lang];

  const go = (page: PageId) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-blue-950 text-blue-100 border-t border-blue-900 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-blue-900">
          {/* Column 1: Brand, Mission & Live Coverage */}
          <div className="lg:col-span-4 space-y-4">
            <div>
              <img
                src={almaLogo}
                alt="ALMA"
                className="w-16 h-16 rounded-md object-cover mb-3"
              />
              {showBrandName && (
                <div className="text-lg font-bold text-white tracking-tight">{t.brandName}</div>
              )}
              <p className="text-xs font-medium text-sky-300 mt-1">{t.footer.tagline}</p>
            </div>

            <p className="text-xs sm:text-sm text-blue-200/85 leading-relaxed">
              {t.footer.description}
            </p>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="bg-blue-900/50 border border-blue-800/80 rounded-lg px-3 py-2.5">
                <div className="text-base font-bold font-mono tabular-nums text-white">
                  {universitiesCount}
                </div>
                <div className="text-[11px] text-blue-200/85">{t.footer.campusesLabel}</div>
              </div>
              <div className="bg-blue-900/50 border border-blue-800/80 rounded-lg px-3 py-2.5">
                <div className="text-base font-bold font-mono tabular-nums text-sky-300">
                  {programsCount}
                </div>
                <div className="text-[11px] text-blue-200/85">{t.footer.programsLabel}</div>
              </div>
            </div>

            <p className="text-xs text-blue-200/80 leading-relaxed">
              <span className="font-semibold text-white">{t.footer.coverageCitiesLabel} </span>
              {t.footer.coverageCitiesList}
            </p>
          </div>

          {/* Column 2: Main Portal Sections */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-sky-300 mb-3.5">
              {t.footer.navTitle}
            </h3>
            <ul className="space-y-2.5 text-sm">
              {(['home', 'programs', 'community', 'dashboard', 'about'] as PageId[]).map((page) => (
                <li key={page}>
                  <button
                    type="button"
                    onClick={() => go(page)}
                    className="text-blue-200 hover:text-white transition-colors text-left"
                  >
                    {t.nav[page]}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Helpful Admissions Shortcuts */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-sky-300 mb-3.5">
              {t.footer.exploreTitle}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => go('home')}
                  className="inline-flex items-center gap-1.5 text-blue-200 hover:text-white transition-colors text-left"
                >
                  <span>{t.footer.exploreLinks.programs}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-70 shrink-0" />
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('programs')}
                  className="inline-flex items-center gap-1.5 text-blue-200 hover:text-white transition-colors text-left"
                >
                  <span>{t.footer.exploreLinks.branches}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-70 shrink-0" />
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('community')}
                  className="inline-flex items-center gap-1.5 text-blue-200 hover:text-white transition-colors text-left"
                >
                  <span>{t.footer.exploreLinks.scholarships}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-70 shrink-0" />
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('dashboard')}
                  className="inline-flex items-center gap-1.5 text-blue-200 hover:text-white transition-colors text-left"
                >
                  <span>{t.footer.exploreLinks.deadlines}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-70 shrink-0" />
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('about')}
                  className="inline-flex items-center gap-1.5 text-blue-200 hover:text-white transition-colors text-left"
                >
                  <span>{t.footer.exploreLinks.reportData}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-70 shrink-0" />
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Official Education Links & Student Team Contact */}
          <div className="lg:col-span-3 space-y-5">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-sky-300 mb-3.5">
                {t.footer.resourcesTitle}
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm">
                <li>
                  <a
                    href="https://escs.am"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-blue-200 hover:text-white transition-colors"
                  >
                    <span>{t.footer.officialResources.escs}</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-75 shrink-0" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://atc.am"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-blue-200 hover:text-white transition-colors"
                  >
                    <span>{t.footer.officialResources.atc}</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-75 shrink-0" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://anqa.am"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-blue-200 hover:text-white transition-colors"
                  >
                    <span>{t.footer.officialResources.anqa}</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-75 shrink-0" />
                  </a>
                </li>
              </ul>
            </div>

            <div className="pt-3 border-t border-blue-900/90 space-y-2 text-xs text-blue-200/90">
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-sky-300 shrink-0 mt-0.5" />
                <span>{t.footer.locationLabel}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                <a
                  href="mailto:info@uniportal.am"
                  className="font-mono hover:text-white transition-colors"
                >
                  info@uniportal.am
                </a>
              </div>
              <button
                type="button"
                onClick={() => go('about')}
                className="inline-flex items-center gap-1 text-sky-300 hover:text-white font-medium pt-0.5"
              >
                <span>{t.footer.contactPageLink} →</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Integrity & Credits Row */}
        <div className="pt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs text-blue-300/85">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>{showBrandName ? t.footer.copyright : t.footer.homeCopyright}</span>
            <span aria-hidden="true">·</span>
            <span>{t.footer.basedOn}</span>
          </div>
          <div className="inline-flex items-center gap-1.5 text-blue-200/80">
            <ShieldCheck className="w-3.5 h-3.5 text-sky-300 shrink-0" />
            <span>{t.footer.officialDataNote}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
