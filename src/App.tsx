import { useCallback, useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { GuidesHub } from './components/GuidesHub';
import { Header } from './components/Header';
import { ImageCompressor } from './components/ImageCompressor';
import { InfoView } from './components/InfoView';
import { PercentageCalculator } from './components/PercentageCalculator';
import { TextCounter } from './components/TextCounter';
import { WorkHoursCalculator } from './components/WorkHoursCalculator';
import { TOOL_SEO_KEYWORDS } from './data/guidesData';
import { INFO_PAGE_IDS, InfoPageId, RouteId, TOOL_IDS, TOOLS, ToolId } from './types';

function parseHashRoute(): { route: RouteId; guideSlug: string | null } {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (raw.startsWith('guides/')) {
    const slug = raw.slice('guides/'.length).trim();
    return { route: 'guides', guideSlug: slug || null };
  }
  if (raw === 'guides') {
    return { route: 'guides', guideSlug: null };
  }
  if (TOOL_IDS.has(raw) || INFO_PAGE_IDS.has(raw)) {
    return { route: raw as RouteId, guideSlug: null };
  }
  return { route: 'text-counter', guideSlug: null };
}

const INFO_TITLES: Record<InfoPageId, string> = {
  about: 'About | QuickTools',
  privacy: 'Privacy Policy | QuickTools',
  terms: 'Terms of Use | QuickTools',
  contact: 'Contact | QuickTools',
};

const TOOL_GUIDE_LINKS: Record<ToolId, { slug: string; label: string }> = {
  'text-counter': {
    slug: 'word-character-counter-guide',
    label: 'Read the full guide: Social limits, essays, and reading time',
  },
  'work-hours': {
    slug: 'work-hours-overtime-decimal-guide',
    label: 'Read the full guide: Unpaid breaks, overnight shifts, and decimal hours chart',
  },
  percentage: {
    slug: 'percentage-formulas-made-simple',
    label: 'Read the full guide: Four everyday percentage formulas with examples',
  },
  'image-compressor': {
    slug: 'compress-images-locally-no-upload',
    label: 'Read the full guide: JPEG vs. WebP vs. PNG and private compression',
  },
};

export default function App() {
  const [navState, setNavState] = useState<{ route: RouteId; guideSlug: string | null }>(() =>
    parseHashRoute(),
  );

  const handleNavigate = useCallback((route: RouteId, guideSlug: string | null = null) => {
    setNavState({ route, guideSlug });
    const nextHash =
      route === 'text-counter'
        ? ''
        : route === 'guides' && guideSlug
          ? `#guides/${guideSlug}`
          : `#${route}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(
        null,
        '',
        nextHash || window.location.pathname + window.location.search,
      );
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setNavState(parseHashRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('popstate', onHashChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('popstate', onHashChange);
    };
  }, []);

  // Sync document title, meta description, OpenGraph tags, and canonical URL per active view
  useEffect(() => {
    const { route, guideSlug } = navState;
    const toolMeta = TOOLS.find((t) => t.id === route);
    const descEl = document.querySelector('meta[name="description"]');
    const kwEl = document.querySelector('meta[name="keywords"]');
    const ogTitleEl = document.querySelector('meta[property="og:title"]');
    const ogDescEl = document.querySelector('meta[property="og:description"]');

    // Update canonical link dynamically for SPA route
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = window.location.origin + window.location.pathname;

    if (toolMeta) {
      document.title = toolMeta.pageTitle;
      if (descEl) descEl.setAttribute('content', toolMeta.metaDescription);
      if (kwEl) kwEl.setAttribute('content', TOOL_SEO_KEYWORDS[toolMeta.id].join(', '));
      if (ogTitleEl) ogTitleEl.setAttribute('content', toolMeta.pageTitle);
      if (ogDescEl) ogDescEl.setAttribute('content', toolMeta.metaDescription);
    } else if (route === 'guides' && !guideSlug) {
      const title = 'Guides & Reference Charts | QuickTools';
      const desc =
        'Practical guides, reference charts, and answers for word counts, work hours, percentages, and private browser image compression.';
      document.title = title;
      if (descEl) descEl.setAttribute('content', desc);
      if (kwEl) {
        kwEl.setAttribute(
          'content',
          Object.values(TOOL_SEO_KEYWORDS).flat().join(', '),
        );
      }
      if (ogTitleEl) ogTitleEl.setAttribute('content', title);
      if (ogDescEl) ogDescEl.setAttribute('content', desc);
    } else if (INFO_PAGE_IDS.has(route)) {
      const title = INFO_TITLES[route as InfoPageId];
      document.title = title;
      if (ogTitleEl) ogTitleEl.setAttribute('content', title);
    }
  }, [navState]);

  const { route: activeRoute, guideSlug } = navState;
  const activeTool = TOOLS.find((t) => t.id === activeRoute);
  const isInfoPage = INFO_PAGE_IDS.has(activeRoute);
  const isGuides = activeRoute === 'guides';

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F7F9] text-[#111827]">
      <Header activeRoute={activeRoute} onNavigate={(r) => handleNavigate(r, null)} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {isInfoPage ? (
          <InfoView
            page={activeRoute as InfoPageId}
            onBackToTools={(tool?: ToolId) => handleNavigate(tool ?? 'text-counter', null)}
          />
        ) : isGuides ? (
          <div className="space-y-6 sm:space-y-8">
            {!guideSlug && (
              <section className="max-w-2xl space-y-2">
                <h1 className="text-3xl font-bold tracking-tight text-[#111827] sm:text-4xl">
                  Guides
                </h1>
                <p className="text-base leading-relaxed text-[#4B5563]">
                  Clear explanations, reference charts, and common answers for word counts, shift
                  hours, percentages, and local image compression.
                </p>
              </section>
            )}
            <GuidesHub
              initialSlug={guideSlug}
              onOpenTool={(tool) => handleNavigate(tool, null)}
              onSelectArticleSlug={(slug) => handleNavigate('guides', slug)}
            />
          </div>
        ) : (
          <div className="space-y-6 sm:space-y-8">
            <section className="max-w-2xl space-y-2">
              <h1 className="text-3xl font-bold tracking-tight text-[#111827] sm:text-4xl">
                {activeTool?.heading}
              </h1>
              <p className="text-base leading-relaxed text-[#4B5563]">{activeTool?.summary}</p>
            </section>

            {activeRoute === 'text-counter' && <TextCounter />}
            {activeRoute === 'work-hours' && <WorkHoursCalculator />}
            {activeRoute === 'percentage' && <PercentageCalculator />}
            {activeRoute === 'image-compressor' && <ImageCompressor />}

            {activeTool && (
              <div className="max-w-3xl border-t border-[#E2E6EC] pt-4">
                <button
                  type="button"
                  onClick={() => handleNavigate('guides', TOOL_GUIDE_LINKS[activeTool.id].slug)}
                  className="cursor-pointer rounded-sm text-sm font-medium text-[#1D4ED8] transition-colors hover:text-[#1E40AF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
                >
                  {TOOL_GUIDE_LINKS[activeTool.id].label} →
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      <Footer activeRoute={activeRoute} onNavigate={(r) => handleNavigate(r, null)} />
    </div>
  );
}
