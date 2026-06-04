import React, { useState, useEffect, useRef, useCallback } from 'react';
import { fetchLatestNews } from './mockApi';
import './NewsFeed.css';

const POLL_INTERVAL_MS = 10_000;
const INITIAL_ARTICLE_COUNT = 10;

function sortByTimestampDesc(articles) {
  return [...articles].sort((a, b) => b.timestamp - a.timestamp);
}

function mergeUniqueById(existing, incoming) {
  const seen = new Set(existing.map((a) => a.id));
  const added = [];
  for (const article of incoming) {
    if (!seen.has(article.id)) {
      seen.add(article.id);
      added.push(article);
    }
  }
  return added;
}

function getLatestTimestamp(articles) {
  if (articles.length === 0) return 0;
  return Math.max(...articles.map((a) => a.timestamp));
}

export default function NewsFeed() {
  const [articles, setArticles] = useState([]);
  const [pendingArticles, setPendingArticles] = useState([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [initialError, setInitialError] = useState(null);
  const [pollError, setPollError] = useState(null);

  const isMountedRef = useRef(true);
  const requestIdRef = useRef(0);
  const articlesRef = useRef([]);
  const pendingRef = useRef([]);

  useEffect(() => {
    articlesRef.current = articles;
  }, [articles]);

  useEffect(() => {
    pendingRef.current = pendingArticles;
  }, [pendingArticles]);

  const fetchAndApply = useCallback(async (sinceTimestamp, { isInitial = false } = {}) => {
    const requestId = ++requestIdRef.current;

    try {
      const fetched = await fetchLatestNews(sinceTimestamp);
      if (!isMountedRef.current || requestId !== requestIdRef.current) {
        return;
      }

      const known = [...articlesRef.current, ...pendingRef.current];
      const newOnes = mergeUniqueById(known, fetched);

      if (isInitial) {
        const combined = sortByTimestampDesc([...known, ...newOnes]).slice(
          0,
          INITIAL_ARTICLE_COUNT
        );
        setArticles(combined);
        setPendingArticles([]);
        setInitialError(null);
      } else if (newOnes.length > 0) {
        setPendingArticles((prev) =>
          sortByTimestampDesc(mergeUniqueById(known, [...prev, ...newOnes]))
        );
        setPollError(null);
      }

      return newOnes;
    } catch (err) {
      if (!isMountedRef.current || requestId !== requestIdRef.current) {
        return;
      }

      const message = err instanceof Error ? err.message : 'Failed to load news';

      if (isInitial) {
        setInitialError(message);
      } else {
        setPollError(message);
      }
    }
  }, []);

  const loadInitialArticles = useCallback(async () => {
    setIsInitialLoading(true);
    setInitialError(null);
    setArticles([]);
    setPendingArticles([]);

    let sinceTimestamp = 0;
    let collected = [];

    while (collected.length < INITIAL_ARTICLE_COUNT) {
      const requestId = ++requestIdRef.current;

      try {
        const fetched = await fetchLatestNews(sinceTimestamp);
        if (!isMountedRef.current || requestId !== requestIdRef.current) {
          return;
        }

        const newOnes = mergeUniqueById(collected, fetched);
        if (newOnes.length === 0) break;

        collected = sortByTimestampDesc([...collected, ...newOnes]);
        sinceTimestamp = getLatestTimestamp(collected);
      } catch (err) {
        if (!isMountedRef.current || requestId !== requestIdRef.current) {
          return;
        }
        const message = err instanceof Error ? err.message : 'Failed to load news';
        setInitialError(message);
        setIsInitialLoading(false);
        return;
      }
    }

    if (!isMountedRef.current) return;

    setArticles(collected.slice(0, INITIAL_ARTICLE_COUNT));
    setPendingArticles([]);
    setInitialError(null);
    setIsInitialLoading(false);
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    loadInitialArticles();

    return () => {
      isMountedRef.current = false;
      requestIdRef.current += 1;
    };
  }, [loadInitialArticles]);

  useEffect(() => {
    if (isInitialLoading || initialError) return;

    const poll = async () => {
      const sinceTimestamp = getLatestTimestamp([
        ...articlesRef.current,
        ...pendingRef.current,
      ]);
      await fetchAndApply(sinceTimestamp);
    };

    const intervalId = setInterval(poll, POLL_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, [isInitialLoading, initialError, fetchAndApply]);

  const handleLoadNewArticles = () => {
    setArticles((current) =>
      sortByTimestampDesc(mergeUniqueById(current, pendingArticles))
    );
    setPendingArticles([]);
    setPollError(null);
  };

  const handleRetryInitial = () => {
    loadInitialArticles();
  };

  const pendingCount = pendingArticles.length;

  return (
    <div className="news-feed">
      <h1>Breaking News</h1>

      {isInitialLoading && (
        <p className="news-feed__status" role="status">
          Loading latest articles…
        </p>
      )}

      {initialError && !isInitialLoading && (
        <div className="news-feed__error" role="alert">
          <p>{initialError}</p>
          <button type="button" onClick={handleRetryInitial}>
            Try again
          </button>
        </div>
      )}

      {!isInitialLoading && !initialError && (
        <>
          {pendingCount > 0 && (
            <button
              type="button"
              className="news-feed__load-new"
              onClick={handleLoadNewArticles}
            >
              Load {pendingCount} new article{pendingCount === 1 ? '' : 's'}
            </button>
          )}

          {pollError && (
            <p className="news-feed__poll-error" role="status">
              Could not check for updates: {pollError}
            </p>
          )}

          <ul className="news-feed__list">
            {articles.map((article) => (
              <li key={article.id} className="news-feed__item">
                <h2>{article.title}</h2>
                <time dateTime={new Date(article.timestamp).toISOString()}>
                  {new Date(article.timestamp).toLocaleString()}
                </time>
              </li>
            ))}
          </ul>

          {articles.length === 0 && (
            <p className="news-feed__empty">No articles available.</p>
          )}
        </>
      )}
    </div>
  );
}
