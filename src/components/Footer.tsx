import { InfoPageId, RouteId } from '../types';

interface FooterProps {
  activeRoute: RouteId;
  onNavigate: (route: RouteId) => void;
}

const INFO_LINKS: { id: InfoPageId; label: string }[] = [
  { id: 'about', label: 'About' },
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'terms', label: 'Terms' },
  { id: 'contact', label: 'Contact' },
];

export function Footer({ activeRoute, onNavigate }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#E2E6EC] bg-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-6 text-sm text-[#6B7280] sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-medium text-[#374151]">QuickTools</span>
          <span aria-hidden="true">·</span>
          <span>All processing stays in your browser</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">© {year}</span>
        </div>

        <nav aria-label="Site information" className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <button
            type="button"
            aria-current={activeRoute === 'guides' ? 'page' : undefined}
            onClick={() => onNavigate('guides')}
            className={`cursor-pointer whitespace-nowrap rounded-sm text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 ${
              activeRoute === 'guides'
                ? 'font-medium text-[#1D4ED8]'
                : 'text-[#6B7280] hover:text-[#111827]'
            }`}
          >
            Guides
          </button>
          {INFO_LINKS.map((link) => {
            const isActive = activeRoute === link.id;
            return (
              <button
                key={link.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onNavigate(link.id)}
                className={`cursor-pointer whitespace-nowrap rounded-sm text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 ${
                  isActive
                    ? 'font-medium text-[#1D4ED8]'
                    : 'text-[#6B7280] hover:text-[#111827]'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>
      </div>
    </footer>
  );
}
