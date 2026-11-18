import { useEffect, useState } from 'react';

export interface BoardMember {
  id: number;
  name: string;
  position: string;
  mission: string;
  avatar: string | null;
}

// Enveloppe renvoyée par api.renderers.StandardJSONRenderer.
interface ApiEnvelope<T> {
  code: number;
  message: string;
  data: T;
}

// VITE_API_URL contient déjà le préfixe "/api/v1" (ex. http://localhost:8000/api/v1).
const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');
const BOARD_ENDPOINT = `${API_URL}/board/`;

let cache: BoardMember[] | null = null;

export function useBoardMembers() {
  const [members, setMembers] = useState<BoardMember[]>(cache ?? []);
  const [loading, setLoading] = useState(cache === null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (cache) return;
    const controller = new AbortController();

    fetch(BOARD_ENDPOINT, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<ApiEnvelope<BoardMember[]>>;
      })
      .then((body) => {
        if (!Array.isArray(body.data)) throw new Error('Format de réponse inattendu');
        cache = body.data;
        setMembers(body.data);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setError(true);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  return { members, loading, error };
}