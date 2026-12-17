const minimumArticles = 4;

type Candidate = {
  slug: string;
  tarotPageIds?: string[] | null;
};

// The query supplies newest first. Only the unfilled slots are randomized.
export function selectArticles<T extends Candidate>(articles: readonly T[], pageId?: string): T[] {
  const seen = new Set<string>();
  const selected: T[] = [];
  const remaining: T[] = [];

  for (const article of articles) {
    if (seen.has(article.slug)) continue;
    seen.add(article.slug);
    if (!pageId || article.tarotPageIds?.includes(pageId)) {
      selected.push(article);
      if (!pageId && selected.length === minimumArticles) break;
    } else {
      remaining.push(article);
    }
  }

  while (selected.length < minimumArticles && remaining.length) {
    const index = Math.floor(Math.random() * remaining.length);
    selected.push(remaining.splice(index, 1)[0]);
  }

  return selected.length >= minimumArticles ? selected : [];
}
