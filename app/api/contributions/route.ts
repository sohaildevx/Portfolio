import { NextResponse } from "next/server";

type Status = "merged" | "open" | "closed";

interface GithubSearchItem {
  title: string;
  html_url: string;
  repository_url: string;
  updated_at: string;
}

interface Contribution {
  title: string;
  url: string;
  repo: string;
  date: string;
}

const STATUS_QUERY: Record<Status, string> = {
  merged: "is:merged",
  open: "is:open",
  closed: "is:closed is:unmerged",
};

const PER_PAGE = 100;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const statusParam = searchParams.get("status");
  const status: Status =
    statusParam === "open" || statusParam === "closed" ? statusParam : "merged";

  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const username = process.env.GITHUB_USERNAME || "sohaildevx";
  const token = process.env.GITHUB_TOKEN;

  const query = encodeURIComponent(
    `type:pr author:${username} ${STATUS_QUERY[status]}`
  );

  const url =
    `https://api.github.com/search/issues?q=${query}` +
    `&sort=updated&order=desc&per_page=${PER_PAGE}&page=${page}`;

  try {
    const response = await fetch(url, {
      headers: {
        Accept: "application/vnd.github+json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
     
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      const rateLimited = response.status === 403 || response.status === 429;
      return NextResponse.json(
        {
          error: rateLimited
            ? "GitHub rate limit reached — try again in a minute."
            : "Failed to fetch contributions from GitHub.",
        },
        {
          status: rateLimited ? 503 : 502,
          headers: { "Cache-Control": "no-store" },
        }
      );
    }

    const data = await response.json();

    const items: Contribution[] = (data.items ?? []).map(
      (item: GithubSearchItem) => ({
        title: item.title,
        url: item.html_url,
        repo: item.repository_url.replace("https://api.github.com/repos/", ""),
        date: item.updated_at,
      })
    );

    const total: number = data.total_count ?? items.length;

    return NextResponse.json(
      { total, items, page, perPage: PER_PAGE },
      {
        headers: {
          "Cache-Control":
            "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not reach GitHub." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
