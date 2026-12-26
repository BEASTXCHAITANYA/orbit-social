import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api/client.js';

/**
 * Loads the feed page by page and exposes helpers to change posts locally, so
 * likes, comments and new posts appear without refetching. Passing viewerId
 * reloads the feed on login or logout, because likedByMe differs per person.
 */
export function useFeed({ sort, author, viewerId, enabled }) {
  const [posts, setPosts] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const cursor = useRef(null);
  const controller = useRef(null);

  const load = useCallback(
    async ({ reset }) => {
      // A newer request replaces an unfinished one, e.g. on a quick tab change.
      controller.current?.abort();
      const current = new AbortController();
      controller.current = current;

      if (reset) {
        cursor.current = null;
        setPosts([]);
      }
      setStatus('loading');
      try {
        const page = await api.listPosts({
          sort,
          author,
          cursor: cursor.current,
          signal: current.signal,
        });
        cursor.current = page.nextCursor;
        setPosts((existing) => {
          // Like counts can move a post between pages, so skip repeats.
          const seen = new Set(existing.map((post) => post._id));
          return [...existing, ...page.posts.filter((post) => !seen.has(post._id))];
        });
        setStatus('ready');
      } catch (error) {
        if (error.name !== 'AbortError') setStatus('error');
      }
    },
    [sort, author],
  );

  useEffect(() => {
    if (!enabled) return undefined;
    load({ reset: true });
    return () => controller.current?.abort();
  }, [enabled, load, viewerId]);

  const updatePost = useCallback((id, patch) => {
    setPosts((list) => list.map((post) => (post._id === id ? { ...post, ...patch } : post)));
  }, []);
  const addPost = useCallback((post) => setPosts((list) => [post, ...list]), []);
  const removePost = useCallback((id) => {
    setPosts((list) => list.filter((post) => post._id !== id));
  }, []);
  const loadMore = useCallback(() => load({ reset: false }), [load]);

  const hasMore = status === 'ready' && cursor.current !== null;
  return { posts, status, hasMore, loadMore, updatePost, addPost, removePost };
}
