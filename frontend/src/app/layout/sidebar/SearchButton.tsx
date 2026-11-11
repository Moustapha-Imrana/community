import { memo } from 'react';
import { Search } from 'lucide-react';
import { focusRing } from './constants';

interface SearchButtonProps {
  rail: boolean;
  onClick: () => void;
}

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.platform);

export const SearchButton = memo<SearchButtonProps>(({ rail, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    title="Rechercher (Ctrl+K)"
    aria-label="Rechercher"
    aria-keyshortcuts="Control+K Meta+K"
    className={`flex w-full items-center rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-500 transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-800 ${focusRing} ${
      rail ? 'h-10 justify-center' : 'h-9 gap-2 px-3'
    }`}
  >
    <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
    {!rail && (
      <>
        <span className="flex-1 truncate text-left">Rechercher…</span>
        <kbd className="hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 font-sans text-[10px] font-semibold text-slate-400 lg:inline">
          {isMac ? '⌘K' : 'Ctrl K'}
        </kbd>
      </>
    )}
  </button>
));

SearchButton.displayName = 'SearchButton';