
import { supabase } from "../lib/supabase";

/**
 * Article format used by the public GROUP 13 website.
 */
export interface ArticleRecord {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  image: string;
  imageAlt: string;
  publishedAt: string;
  publishedAtISO: string | null;
  content: string[];
  isFeatured: boolean;
}

/**
 * Category format returned by Supabase.
 */
export interface ArticleCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

/**
 * Database relationship formats.
 */
interface RelatedCategory {
  name: string;
}

interface RelatedAuthor {
  full_name: string;
}

interface RelatedMedia {
  storage_path: string;
  alt_text: string | null;
  caption: string | null;
}

interface DatabaseArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: unknown;
  status: string;
  is_featured: boolean;
  published_at: string | null;
  category: RelatedCategory | RelatedCategory[] | null;
  author: RelatedAuthor | RelatedAuthor[] | null;
  media: RelatedMedia | RelatedMedia[] | null;
}

/**
 * Gets the first related record.
 * Supabase relationships can be returned as an object or array.
 */
function getFirstRelated<T>(
  relation: T | T[] | null | undefined
): T | null {
  if (!relation) {
    return null;
  }

  return Array.isArray(relation) ? relation[0] ?? null : relation;
}

/**
 * Converts the JSONB article content into paragraphs.
 *
 * The editor will store article paragraphs as a JSON array.
 * This function also handles a plain text value safely.
 */
function normalizeContent(content: unknown): string[] {
  if (Array.isArray(content)) {
    return content.filter(
      (paragraph): paragraph is string =>
        typeof paragraph === "string" && paragraph.trim().length > 0
    );
  }

  if (typeof content === "string" && content.trim()) {
    return content
      .split(/\n\s*\n/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean);
  }

  return [];
}

/**
 * Converts a database article into the public website format.
 */
function formatArticle(article: DatabaseArticle): ArticleRecord {
  const category = getFirstRelated(article.category);
  const author = getFirstRelated(article.author);
  const media = getFirstRelated(article.media);

  let imageUrl = "";

  if (media?.storage_path) {
    const { data } = supabase.storage
      .from("article-images")
      .getPublicUrl(media.storage_path);

    imageUrl = data.publicUrl;
  }

  const publishedDate = article.published_at
    ? new Date(article.published_at)
    : null;

  const formattedDate =
    publishedDate && !Number.isNaN(publishedDate.getTime())
      ? publishedDate.toLocaleDateString("en-KE", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "";

  return {
    id: article.id,
    slug: article.slug,
    title: article.title,
    excerpt: article.excerpt ?? "",
    category: category?.name?.toUpperCase() ?? "NEWS",
    author: author?.full_name ?? "GROUP 13 NEWSROOM",
    image: imageUrl,
    imageAlt:
      media?.alt_text ??
      media?.caption ??
      article.title,
    publishedAt: formattedDate,
    publishedAtISO: article.published_at,
    content: normalizeContent(article.content),
    isFeatured: article.is_featured,
  };
}

/**
 * Retrieves all currently published articles.
 *
 * Only articles whose publication date has arrived are returned.
 * Results are ordered from newest to oldest.
 */
export async function getPublishedArticles(): Promise<ArticleRecord[]> {
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from("articles")
    .select(`
      id,
      title,
      slug,
      excerpt,
      content,
      status,
      is_featured,
      published_at,
      category:categories(name),
      author:authors(full_name),
      media:media(
        storage_path,
        alt_text,
        caption
      )
    `)
    .eq("status", "published")
    .not("published_at", "is", null)
    .lte("published_at", now)
    .order("published_at", { ascending: false });

  if (error) {
    console.error("Could not retrieve published articles:", error);
    throw new Error(error.message);
  }

  return ((data ?? []) as unknown as DatabaseArticle[]).map(formatArticle);
}

/**
 * Retrieves one published article using its UUID or slug.
 */
export async function getPublishedArticle(
  identifier: string
): Promise<ArticleRecord | null> {
  const now = new Date().toISOString();

  const isUUID =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      identifier
    );

  let query = supabase
    .from("articles")
    .select(`
      id,
      title,
      slug,
      excerpt,
      content,
      status,
      is_featured,
      published_at,
      category:categories(name),
      author:authors(full_name),
      media:media(
        storage_path,
        alt_text,
        caption
      )
    `)
    .eq("status", "published")
    .not("published_at", "is", null)
    .lte("published_at", now);

  query = isUUID
    ? query.eq("id", identifier)
    : query.eq("slug", identifier);

  const { data, error } = await query.maybeSingle();

  if (error) {
    console.error("Could not retrieve article:", error);
    throw new Error(error.message);
  }

  if (!data) {
    return null;
  }

  return formatArticle(data as unknown as DatabaseArticle);
}

/**
 * Retrieves all available article categories.
 */
export async function getArticleCategories(): Promise<ArticleCategory[]> {
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, description")
    .order("name", { ascending: true });

  if (error) {
    console.error("Could not retrieve article categories:", error);
    throw new Error(error.message);
  }

  return (data ?? []) as ArticleCategory[];
}

/**
 * Retrieves the three most recently published featured articles.
 */
export async function getFeaturedArticles(): Promise<ArticleRecord[]> {
  const articles = await getPublishedArticles();

  return articles
    .filter((article) => article.isFeatured)
    .slice(0, 3);
}

