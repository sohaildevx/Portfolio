"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ExternalLink, Loader2 } from "lucide-react";

type Status = "merged" | "open" | "closed";

interface Contribution {
  title: string;
  url: string;
  repo: string;
  date: string;
}

const TABS: { key: Status; label: string }[] = [
  { key: "merged", label: "Merged" },
  { key: "open", label: "Open" },
  { key: "closed", label: "Closed" },
];

const INITIAL_VISIBLE = 5;
const PER_PAGE = 100;
// GitHub's search API only serves the first 1000 results
const MAX_RESULTS = 1000;

const DOT_COLORS: Record<Status, string> = {
  merged: "bg-purple-500",
  open: "bg-green-500",
  closed: "bg-zinc-400",
};

const OpenSourceContributions = () => {
  const [status, setStatus] = useState<Status>("merged");
  const [items, setItems] = useState<Contribution[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(null);
    setShowAll(false);
    setItems([]);
    setTotal(0);

    const load = async () => {
      try {
        const res = await fetch(`/api/contributions?status=${status}&page=1`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to load contributions");
        }

        if (!cancelled) {
          setItems(data.items ?? []);
          setTotal(data.total ?? 0);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load contributions"
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [status]);

  const loadAll = async () => {
    if (loadingMore) return;
    setLoadingMore(true);

    try {
      let all = items;
      const nextPage = Math.floor(all.length / PER_PAGE) + 1;

      for (
        let page = nextPage;
        page <= MAX_RESULTS / PER_PAGE && all.length < total;
        page++
      ) {
        const res = await fetch(
          `/api/contributions?status=${status}&page=${page}`
        );
        if (!res.ok) break;

        const data = await res.json();
        if (!data.items?.length) break;

        all = [...all, ...data.items];
        setItems(all);
      }

      setShowAll(true);
    } finally {
      setLoadingMore(false);
    }
  };

  const cappedTotal = Math.min(total, MAX_RESULTS);
  const visibleItems = showAll ? items : items.slice(0, INITIAL_VISIBLE);
  const remaining = cappedTotal - visibleItems.length;

  return (
    <div className="w-full max-w-3xl mx-auto mt-10 sm:mt-14 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
          Open Source Contributions
        </h3>

        <div className="inline-flex items-center gap-1 self-start sm:self-auto rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-900 p-1">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setStatus(tab.key)}
              aria-pressed={status === tab.key}
              className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                status === tab.key
                  ? "bg-white dark:bg-zinc-700 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-500 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <ul className="space-y-5" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <li key={i} className="flex items-center gap-3">
              <span className="h-2 w-2 shrink-0 rounded-full bg-gray-200 dark:bg-zinc-800" />
              <div className="flex-1 space-y-2">
                <div className="h-4 rounded bg-gray-200 dark:bg-zinc-800 animate-pulse w-3/4" />
                <div className="h-3 rounded bg-gray-100 dark:bg-zinc-900 animate-pulse w-1/3" />
              </div>
            </li>
          ))}
        </ul>
      )}

      {!loading && error && (
        <div className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm text-red-700 dark:text-red-400">
          {error}
        </div>
      )}

      {!loading && !error && visibleItems.length === 0 && (
        <p className="text-sm sm:text-base text-gray-500 dark:text-zinc-400 py-4">
          No {status} contributions found.
        </p>
      )}

      {!loading && !error && visibleItems.length > 0 && (
        <>
          <ul className="divide-y divide-dashed divide-gray-200 dark:divide-zinc-800">
            {visibleItems.map((item) => (
              <li key={`${item.url}`} className="flex items-start gap-3 py-4">
                <span
                  className={`mt-2 h-2 w-2 shrink-0 rounded-full ${DOT_COLORS[status]}`}
                />
                <div className="min-w-0">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group text-sm sm:text-base font-medium text-gray-900 dark:text-white hover:text-purple-600 dark:hover:text-purple-400 transition-colors break-words"
                  >
                    {item.title}
                    <ExternalLink className="inline-block ml-1.5 h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </a>
                  <p className="mt-1 text-xs sm:text-sm text-gray-500 dark:text-zinc-400 break-all">
                    {item.repo}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          {remaining > 0 && (
            <div className="flex justify-center mt-6">
              <button
                onClick={loadAll}
                disabled={loadingMore}
                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-6 py-2.5 text-sm font-medium text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-60"
              >
                {loadingMore ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
                View All ({remaining} more)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default OpenSourceContributions;
