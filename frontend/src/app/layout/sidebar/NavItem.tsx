import { memo } from 'react';
import { NavLink } from 'react-router-dom';
import { pathForTab } from '../../routes';
import { badgeStyles, focusRing, NESTED_ROUTES } from './constants';
import type { NavEntry } from './types';

interface NavItemProps {
  item: NavEntry;
  rail: boolean;
  count?: number;
  onSelect: () => void;
}

export const NavItem = memo<NavItemProps>(({ item, rail, count, onSelect }) => {
  const Icon = item.icon;
  const hasCount = typeof count === 'number' && count > 0;
  const countLabel = hasCount ? (count > 99 ? '99+' : String(count)) : '';
  const countA11y = hasCount ? `${count} nouveauté${count > 1 ? 's' : ''}` : '';

  return (
    <NavLink
      to={pathForTab(item.id)}
      end={!NESTED_ROUTES.has(item.id)}
      onClick={onSelect}
      title={item.label}
      className={({ isActive }) =>
        `group relative flex w-full items-center rounded-lg text-left text-[13px] transition-colors ${focusRing} ${
          rail ? 'justify-center py-2.5' : 'gap-3 px-3 py-2'
        } ${
          isActive
            ? 'bg-blue-50 font-semibold text-blue-800'
            : 'font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900'
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-blue-600" aria-hidden="true" />
          )}
          <span className="relative shrink-0">
            <Icon
              className={`h-4 w-4 transition-colors ${
                isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'
              }`}
              aria-hidden="true"
            />
            {rail && hasCount && (
              <span
                className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold leading-none text-white ring-2 ring-white"
                aria-hidden="true"
              >
                {countLabel}
              </span>
            )}
          </span>
          {rail ? (
            <span className="sr-only">
              {item.label}
              {hasCount ? `, ${countA11y}` : ''}
            </span>
          ) : (
            <>
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              {hasCount ? (
                <span
                  className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold leading-none text-white"
                  aria-label={countA11y}
                >
                  {countLabel}
                </span>
              ) : (
                item.badge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${
                      badgeStyles[item.badgeColor ?? 'emerald']
                    }`}
                  >
                    {item.badge}
                  </span>
                )
              )}
            </>
          )}
        </>
      )}
    </NavLink>
  );
});

NavItem.displayName = 'NavItem';