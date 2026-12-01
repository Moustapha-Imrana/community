import { ChevronDown } from 'lucide-react';
import { memo, useId } from 'react';
import { NavItem } from './NavItem';
import type { NavSection } from './types';

interface NavGroupProps {
  section: NavSection;
  rail: boolean;
  isFirst: boolean;
  isOpen: boolean;
  badges?: Record<string, number>;
  onToggle: () => void;
  onSelect: () => void;
}

export const NavGroup = memo<NavGroupProps>(
  ({ section, rail, isFirst, isOpen, badges, onToggle, onSelect }) => {
  const headingId = useId();
  const listId = useId();

  return (
    <section aria-labelledby={headingId}>
      {rail && !isFirst && <div className="mx-3 mb-2 border-t border-slate-100" aria-hidden="true" />}
      <h2
        id={headingId}
        className={rail ? 'sr-only' : 'mb-1.5 text-[11px] font-semibold tracking-wide text-slate-400'}
      >
        {rail ? (
          section.label
        ) : (
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={isOpen}
            aria-controls={listId}
            className="flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left transition hover:bg-slate-50 hover:text-slate-700"
          >
            {section.label}
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        )}
      </h2>
      <ul id={listId} className="space-y-0.5" hidden={!rail && !isOpen}>
        {section.items.map((item) => (
          <li key={item.id}>
            <NavItem
              item={item}
              rail={rail}
              count={badges?.[item.id]}
              onSelect={onSelect}
            />
          </li>
        ))}
      </ul>
    </section>
  );
  }
);

NavGroup.displayName = 'NavGroup';