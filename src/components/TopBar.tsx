import React from 'react';

interface TopBarProps {
  onNewCampaign: () => void;
  savedCount: number;
}

export const TopBar: React.FC<TopBarProps> = ({ onNewCampaign, savedCount }) => {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-[#F7F6F2]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-6 py-4">
        <a
          href="#studio-top"
          className="font-display text-lg font-bold tracking-tight text-[#141413] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9381E]"
        >
          Brand Builder
        </a>

        <nav
          aria-label="Primary studio sections"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#64625D]"
        >
          <a
            href="#brief-panel"
            className="transition-colors duration-150 hover:text-[#141413] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Product Brief
          </a>
          <a
            href="#anchor-section"
            className="transition-colors duration-150 hover:text-[#141413] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Anchor Spec
          </a>
          <a
            href="#campaign-board"
            className="transition-colors duration-150 hover:text-[#141413] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Campaign Board
          </a>
          <a
            href="#saved-campaigns"
            className="transition-colors duration-150 hover:text-[#141413] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Archive ({savedCount})
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onNewCampaign}
            className="rounded-lg bg-[#141413] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#2A2927] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9381E] whitespace-nowrap shrink-0 cursor-pointer"
          >
            New Campaign
          </button>
        </div>
      </div>
    </header>
  );
};
