import { memo, useId } from 'react';
import { NavItem } from './NavItem';
import type { NavSection } from './types';

interface NavGroupProps {
  section: NavSection;
  rail: boolean;
  isFirst: boolean;
  badges?: Record<string, number>;
  onSelect: () => void;
}

export const NavGroup = memo<NavGroupProps>(({ section, rail, isFirst, badges, onSelect }) => {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId}>
      {rail && !isFirst && <div className="mx-3 mb-2 border-t border-slate-100" aria-hidden="true" />}
      <h2
        id={headingId}
        className={rail ? 'sr-only' : 'mb-1.5 px-3 text-[11px] font-semibold tracking-wide text-slate-400'}
      >
        {section.label}
      </h2>
      <ul className="space-y-0.5">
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
});

NavGroup.displayName = 'NavGroup';