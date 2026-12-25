import { SidebarTab } from '../types/collage';

interface TopBarProps {
  activeTab: SidebarTab;
  onSelectTab: (tab: SidebarTab) => void;
  onOpenExport: () => void;
}

const NAV_ITEMS: { id: SidebarTab; label: string }[] = [
  { id: 'templates', label: 'Templates' },
  { id: 'photos', label: 'Photos' },
  { id: 'stickers', label: 'Stickers' },
  { id: 'effects', label: 'Effects' },
  { id: 'text', label: 'Text' },
];

export function TopBar({ activeTab, onSelectTab, onOpenExport }: TopBarProps) {
  return (
    <header className="h-14 px-5 md:px-6 bg-[#141416] border-b border-[#26262a] flex items-center justify-between gap-8 shrink-0 z-30">
      {/* Zone 1: Single-element Brand Wordmark */}
      <a
        href="#top"
        onClick={(e) => {
          e.preventDefault();
          onSelectTab('templates');
        }}
        className="font-display text-xl font-bold tracking-tight text-[#F4F4F5] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm"
      >
        ilipic
      </a>

      {/* Zone 2: 4 concise single-line navigation links */}
      <nav
        aria-label="Workspace sections"
        className="flex items-center gap-5 md:gap-7 overflow-x-auto no-scrollbar"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm ${
                isActive ? 'text-[#F4F4F5]' : 'text-[#9A9AA3] hover:text-[#F4F4F5]'
              }`}
            >
              {item.label}
              <span
                className={`absolute left-0 right-0 -bottom-[17px] h-[2px] transition-opacity duration-150 ${
                  isActive ? 'bg-[#F4F4F5] opacity-100' : 'bg-[#F4F4F5] opacity-0'
                }`}
              />
            </button>
          );
        })}
      </nav>

      {/* Zone 3: 1 primary action */}
      <button
        type="button"
        onClick={onOpenExport}
        className="px-4 py-2 text-xs font-semibold text-[#0F0F11] bg-[#F4F4F5] hover:bg-white rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        Export
      </button>
    </header>
  );
}
