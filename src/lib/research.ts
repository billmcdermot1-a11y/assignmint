import type { Citation, FigureImage } from './pdf';

export interface ResearchResult {
  context: string;
  sources: {
    title: string;
    url: string;
    snippet: string;
    year: string;
    author: string;
    source: string;
  }[];
  images: { url: string; caption: string; credit: string }[];
  query: string;
}

export interface ResearchHooks {
  setResearching: (v: boolean) => void;
  setResearch: (r: ResearchResult | null) => void;
  setResearchError: (e: string) => void;
}

export async function runResearch(
  topic: string,
  subject: string,
  hooks: ResearchHooks
): Promise<ResearchResult | null> {
  hooks.setResearching(true);
  hooks.setResearchError('');
  try {
    const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/research`;
    const headers = {
      Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
    };
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify({ topic, subject }),
    });
    if (!response.ok) throw new Error(`Request failed (${response.status})`);
    const data = await response.json();
    if (!data || typeof data !== 'object' || !Array.isArray(data.sources)) {
      throw new Error('Unexpected research response');
    }
    const result: ResearchResult = {
      context: typeof data.context === 'string' ? data.context : '',
      sources: data.sources,
      images: Array.isArray(data.images) ? data.images : [],
      query: typeof data.query === 'string' ? data.query : topic,
    };
    hooks.setResearch(result);
    return result;
  } catch {
    hooks.setResearchError('Could not reach the research service — writing from topic knowledge instead.');
    hooks.setResearch(null);
    return null;
  } finally {
    hooks.setResearching(false);
  }
}

export function researchToCitations(research: ResearchResult | null): Citation[] {
  if (!research || research.sources.length === 0) return [];
  return research.sources.map((s) => ({
    author: s.author,
    title: s.title,
    source: s.source,
    year: s.year,
    url: s.url,
  }));
}

export async function urlToFigure(
  url: string,
  caption: string,
  credit: string
): Promise<FigureImage | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    if (!blob.type.startsWith('image/')) return null;
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('read failed'));
      reader.readAsDataURL(blob);
    });
    return { dataUrl, caption, credit };
  } catch {
    return null;
  }
}

export function buildResearchedContext(
  research: ResearchResult | null,
  baseFacts: string[]
): string[] {
  if (!research) return baseFacts;
  const researched = research.sources
    .map((s) => s.snippet)
    .filter((s) => s.length > 40)
    .map((s) => s.replace(/\s+/g, ' ').trim());
  const contextSentence = research.context
    ? research.context.split(/(?<=\.)\s/).slice(0, 2).join(' ')
    : '';
  return [contextSentence, ...researched].filter(Boolean);
}
