import { ChevronDown } from 'lucide-react';
import { RouteId, TOOLS, ToolId } from '../types';

interface HeaderProps {
  activeRoute: RouteId;
  onNavigate: (route: RouteId) => void;
}

export function Header({ activeRoute, onNavigate }: HeaderProps) {
  const selectValue =
    activeRoute === 'guides' || TOOLS.some((t) => t.id === activeRoute)
      ? activeRoute
      : 'text-counter';

  return (
    <header className="sticky top-0 z-20 border-b border-[#E2E6EC] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:h-16 sm:gap-8 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('text-counter')}
          className="cursor-pointer whitespace-nowrap shrink-0 rounded-sm text-lg font-bold tracking-tight text-[#111827] transition-colors hover:text-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
        >
          QuickTools
        </button>

        {/* Desktop horizontal tool links */}
        <nav aria-label="Main navigation" className="hidden items-center gap-6 md:flex">
          {TOOLS.map((tool) => {
            const isActive = activeRoute === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onNavigate(tool.id)}
                className={`relative cursor-pointer whitespace-nowrap shrink-0 py-1.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 rounded-sm ${
                  isActive
                    ? 'text-[#1D4ED8]'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {tool.navLabel}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#1D4ED8] sm:-bottom-[21px]"
                  />
                )}
              </button>
            );
          })}
          <button
            type="button"
            aria-current={activeRoute === 'guides' ? 'page' : undefined}
            onClick={() => onNavigate('guides')}
            className={`relative cursor-pointer whitespace-nowrap shrink-0 py-1.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 rounded-sm ${
              activeRoute === 'guides'
                ? 'text-[#1D4ED8]'
                : 'text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            Guides
            {activeRoute === 'guides' && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#1D4ED8] sm:-bottom-[21px]"
              />
            )}
          </button>
        </nav>

        {/* Mobile compact tool selector */}
        <div className="relative md:hidden">
          <label htmlFor="mobile-tool-select" className="sr-only">
            Select a tool or guides
          </label>
          <select
            id="mobile-tool-select"
            value={selectValue}
            onChange={(e) => onNavigate(e.target.value as ToolId | 'guides')}
            className="min-h-[40px] cursor-pointer appearance-none rounded-lg border border-[#D1D5DB] bg-white py-1.5 pl-3 pr-9 text-sm font-medium text-[#111827] transition-colors hover:border-[#9CA3AF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
          >
            {TOOLS.map((tool) => (
              <option key={tool.id} value={tool.id}>
                {tool.navLabel}
              </option>
            ))}
            <option value="guides">Guides</option>
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
          />
        </div>
      </div>
    </header>
  );
}
