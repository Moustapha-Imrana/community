import { useEffect, useState, useSyncExternalStore } from 'react';
import { COLLAPSED_KEY, MOBILE_QUERY } from './constants';

/** Mode réduit mémorisé (tolère un localStorage absent ou bloqué). */
export function usePersistedCollapsed() {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(COLLAPSED_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(COLLAPSED_KEY, collapsed ? '1' : '0');
    } catch {
      /* stockage indisponible : l'état reste valable pour la session */
    }
  }, [collapsed]);

  return [collapsed, setCollapsed] as const;
}

export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(query);
      media.addEventListener('change', notify);
      return () => media.removeEventListener('change', notify);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}

/** Raccourci global Ctrl/⌘ + K pour ouvrir la recherche. */
export function useSearchShortcut(onOpenSearch: (() => void) | undefined, enabled: boolean) {
  useEffect(() => {
    if (!onOpenSearch || !enabled) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        onOpenSearch();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onOpenSearch, enabled]);
}

/**
 * Tiroir mobile : Échap ferme, scroll de la page verrouillé, focus géré,
 * fermeture automatique si l'écran passe en mode desktop.
 */
export function useDrawerBehavior(
  isOpen: boolean,
  onClose: () => void,
  closeButtonRef: React.RefObject<HTMLButtonElement | null>
) {
  useEffect(() => {
    if (!isOpen) return;

    const media = window.matchMedia(MOBILE_QUERY);
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;

    if (media.matches) {
      document.body.style.overflow = 'hidden';
      closeButtonRef.current?.focus();
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const onMediaChange = (event: MediaQueryListEvent) => {
      if (!event.matches) onClose();
    };

    document.addEventListener('keydown', onKeyDown);
    media.addEventListener('change', onMediaChange);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      media.removeEventListener('change', onMediaChange);
      previouslyFocused?.focus?.();
    };
  }, [isOpen, onClose, closeButtonRef]);
}