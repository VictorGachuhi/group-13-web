
export interface NewsArticle {
  id: string | number;
  category: string;
  title: string;
  excerpt: string;
  image: string;
  imageAlt: string;
  author: string;
  publishedAt: string;
  content: string[];
}
