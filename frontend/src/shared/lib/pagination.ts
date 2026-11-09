import type { ApiPage } from '../types';

/**
 * Numéro de la page suivante d'une réponse DRF paginée, ou undefined s'il n'y en a plus.
 * Utilisable directement comme `getNextPageParam` de useInfiniteQuery.
 */
export const getNextPageParam = (lastPage: ApiPage<unknown>): number | undefined => {
  if (!lastPage.next) return undefined;
  const origin = globalThis.location?.origin ?? 'http://localhost';
  const page = Number(new URL(lastPage.next, origin).searchParams.get('page'));
  return Number.isInteger(page) && page > 0 ? page : undefined;
};