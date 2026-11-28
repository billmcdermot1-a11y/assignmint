const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface WikiSummary {
  title: string;
  extract: string;
  content_urls?: { desktop?: { page?: string } };
  originalimage?: { source: string };
  thumbnail?: { source: string };
}

interface WikiSearchResult {
  id: string;
  key: string;
  title: string;
  excerpt?: string;
  description?: string;
}

interface WikiMediaItem {
  title: string;
  index: number;
  image_repository?: string;
  image?: string;
  description?: string;
  lead?: boolean;
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanUrl(u?: string): string {
  if (!u) return "";
  return u.startsWith("//") ? `https:${u}` : u;
}

async function fetchJson(url: string, timeoutMs = 8000): Promise<unknown> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { "User-Agent": "AssignMint/1.0 (study tool)" },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { topic, subject } = await req.json().catch(() => ({ topic: "", subject: "" }));
    const query = String(topic || subject || "").trim();
    if (!query) {
      return new Response(JSON.stringify({ error: "A topic is required." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 1. Search Wikipedia for the most relevant articles
    const search = await fetchJson(
      `https://en.wikipedia.org/w/rest.php/v1/search/page?q=${encodeURIComponent(query)}&limit=4`
    );
    const results: WikiSearchResult[] =
      search && typeof search === "object" && Array.isArray((search as { pages?: unknown }).pages)
        ? ((search as { pages: WikiSearchResult[] }).pages)
        : [];

    const sources: { title: string; url: string; snippet: string; year: string; author: string; source: string }[] = [];
    let context = "";
    const images: { url: string; caption: string; credit: string }[] = [];

    const first = results[0];
    if (first) {
      const summary = await fetchJson(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(first.key)}`
      ) as WikiSummary | null;

      if (summary?.extract) {
        context = stripHtml(summary.extract).slice(0, 1200);
      }

      const imgUrl = cleanUrl(summary?.originalimage?.source || summary?.thumbnail?.source);
      if (imgUrl) {
        images.push({
          url: imgUrl,
          caption: `${first.title} — overview image`,
          credit: `Wikipedia: "${first.title}"`,
        });
      }

      sources.push({
        title: first.title,
        url: summary?.content_urls?.desktop?.page ||
          `https://en.wikipedia.org/wiki/${encodeURIComponent(first.key)}`,
        snippet: stripHtml(first.excerpt || "").slice(0, 200),
        year: new Date().getFullYear().toString(),
        author: "Wikipedia contributors",
        source: "Wikipedia, The Free Encyclopedia",
      });

      // Lead media from the main article
      const media = await fetchJson(
        `https://en.wikipedia.org/w/rest.php/v1/page/${encodeURIComponent(first.key)}/media-list`
      );
      const items: WikiMediaItem[] =
        media && typeof media === "object" && Array.isArray((media as { items?: unknown }).items)
          ? ((media as { items: WikiMediaItem[] }).items)
          : [];

      let added = 0;
      for (const item of items) {
        if (added >= 2) break;
        if (!item.image || !item.image_repository) continue;
        if (!/\.(jpe?g|png)$/i.test(item.title)) continue;
        const fileName = item.title.replace(/^File:/, "");
        const title = fileName.replace(/\.(jpe?g|png)$/i, "").replace(/_/g, " ");
        images.push({
          url:
            "https://commons.wikimedia.org/wiki/Special:FilePath/" +
            encodeURIComponent(fileName) +
            "?width=1000",
          caption: title,
          credit: 'Wikimedia Commons: "' + title + '"',
        });
        added += 1;
      }
    }

    // Secondary sources for works cited
    for (const r of results.slice(1, 3)) {
      sources.push({
        title: r.title,
        url: `https://en.wikipedia.org/wiki/${encodeURIComponent(r.key)}`,
        snippet: stripHtml(r.excerpt || "").slice(0, 200),
        year: new Date().getFullYear().toString(),
        author: "Wikipedia contributors",
        source: "Wikipedia, The Free Encyclopedia",
      });
    }

    return new Response(
      JSON.stringify({ context, sources, images, query }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Research failed." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
