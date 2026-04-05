import { useState, useEffect, useRef, useCallback } from "react";
import { NEWS_REFETCH_MS, NEWS_CACHE_KEY, NEWS_CACHE_TTL, STATIC_NEWS } from "../utils/config.js";
import { fetchNews, cacheSet, cacheGet, classifyError } from "../utils/api.js";

export function useNewsData() {
  const [news, setNews]               = useState(() => cacheGet(NEWS_CACHE_KEY) || STATIC_NEWS);
  const [newsLoading, setNewsLoading] = useState(false);
  const [newsError, setNewsError]     = useState(null);
  const timerRef = useRef(null);

  const loadNews = useCallback(async (isInitial = false) => {
    try {
      if (isInitial) setNewsLoading(true);
      const cached = cacheGet(NEWS_CACHE_KEY);
      if (cached?.length && isInitial) setNews(cached);
      const articles = await fetchNews();
      setNews(articles); setNewsError(null);
      cacheSet(NEWS_CACHE_KEY, articles, NEWS_CACHE_TTL);
    } catch (err) {
      const cached = cacheGet(NEWS_CACHE_KEY);
      if (isInitial && !cached?.length) setNews(STATIC_NEWS);
      setNewsError(err.classified || classifyError(err));
    } finally { if (isInitial) setNewsLoading(false); }
  }, []);

  useEffect(() => { loadNews(true); }, [loadNews]);

  useEffect(() => {
    function tick() { if (!document.hidden) loadNews(false); }
    timerRef.current = setInterval(tick, NEWS_REFETCH_MS);
    function onVis() { if (!document.hidden) loadNews(false); }
    document.addEventListener("visibilitychange", onVis);
    return () => { clearInterval(timerRef.current); document.removeEventListener("visibilitychange", onVis); };
  }, [loadNews]);

  return { news, newsLoading, newsError, refreshNews: () => loadNews(true) };
}
