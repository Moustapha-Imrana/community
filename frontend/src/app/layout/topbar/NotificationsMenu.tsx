import { memo, useCallback, useMemo, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import { focusRing } from './constants';
import { useDismiss } from './hooks';
import type { TopbarNotification } from './types';

interface NotificationsMenuProps {
  items: TopbarNotification[];
  onSelect: (item: TopbarNotification) => void;
  onMarkAllRead: () => void;
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  loadingMore: boolean;
  onLoadMore: () => void;
}

export const NotificationsMenu = memo(function NotificationsMenu({
  items,
  onSelect,
  onMarkAllRead,
  loading,
  error,
  hasMore,
  loadingMore,
  onLoadMore
}: NotificationsMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, rootRef, close);

  const unread = useMemo(() => items.filter((item) => !item.read).length, [items]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={`relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-blue-700 ${focusRing}`}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={unread > 0 ? `Notifications, ${unread} non lue${unread > 1 ? 's' : ''}` : 'Notifications'}
        title="Notifications"
      >
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold leading-none text-white ring-2 ring-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="animate-step-slide absolute right-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <h2 className="text-sm font-bold text-slate-900">Notifications</h2>
            {unread > 0 && (
              <button
                type="button"
                onClick={() => void onMarkAllRead()}
                className={`rounded text-[11px] font-semibold text-blue-600 hover:text-blue-800 ${focusRing}`}
              >
                Tout marquer comme lu
              </button>
            )}
          </div>

          {loading ? (
            <p className="px-4 py-8 text-center text-xs text-slate-500" role="status">
              Chargement des notifications…
            </p>
          ) : error ? (
            <p className="px-4 py-8 text-center text-xs text-red-700" role="alert">
              {error}
            </p>
          ) : items.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <Bell className="mx-auto h-6 w-6 text-slate-300" aria-hidden="true" />
              <p className="mt-2 text-xs font-semibold text-slate-700">Aucune notification</p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Les nouveautés de la communauté s’afficheront ici.
              </p>
            </div>
          ) : (
            <>
              <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                {items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        onSelect(item);
                      }}
                      className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 ${focusRing}`}
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          item.read ? 'bg-transparent' : 'bg-blue-600'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block text-xs ${
                            item.read ? 'font-medium text-slate-600' : 'font-bold text-slate-900'
                          }`}
                        >
                          {item.title}
                        </span>
                        {item.description && (
                          <span className="mt-0.5 line-clamp-2 block text-[11px] text-slate-500">
                            {item.description}
                          </span>
                        )}
                        <span className="mt-1 block text-[10px] text-slate-400">{item.time}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              {hasMore && (
                <button
                  type="button"
                  onClick={onLoadMore}
                  disabled={loadingMore}
                  className={`w-full border-t border-slate-100 px-4 py-2.5 text-[11px] font-semibold text-blue-600 hover:bg-slate-50 disabled:opacity-60 ${focusRing}`}
                >
                  {loadingMore ? 'Chargement…' : 'Afficher plus'}
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
});