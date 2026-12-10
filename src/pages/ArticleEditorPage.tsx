
import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { getArticleCategories, type ArticleCategory } from "../services/articles";
import { useAuth } from "../context/AuthContext";
import "./ArticleEditorPage.css";

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

function makeSlug(value: string) {
  return value.toLowerCase().trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function ArticleEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const isEditing = Boolean(id);

  const [categories, setCategories] = useState<ArticleCategory[]>([]);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [excerpt, setExcerpt] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [body, setBody] = useState("");

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [existingImageUrl, setExistingImageUrl] = useState("");
  const [existingMediaId, setExistingMediaId] = useState<string | null>(null);
  const [imageAlt, setImageAlt] = useState("");
  const [imageCaption, setImageCaption] = useState("");
  const [imageCredit, setImageCredit] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!selectedImage) {
      setImagePreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(selectedImage);
    setImagePreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [selectedImage]);

  useEffect(() => {
    let active = true;

    async function loadEditor() {
      if (!user || !profile) return;

      setLoading(true);
      setError("");

      try {
        const categoryData = await getArticleCategories();
        if (!active) return;

        setCategories(categoryData);

        if (!isEditing) {
          if (categoryData.length) setCategoryId(categoryData[0].id);
          return;
        }

        const { data, error: articleError } = await supabase
          .from("articles")
          .select(`
            id,
            title,
            slug,
            excerpt,
            content,
            category_id,
            featured_image_id,
            media:media(
              id,
              storage_path,
              alt_text,
              caption,
              credit
            )
          `)
          .eq("id", id)
          .single();

        if (articleError) throw articleError;
        if (!active) return;

        setTitle(data.title ?? "");
        setSlug(data.slug ?? "");
        setSlugEdited(true);
        setExcerpt(data.excerpt ?? "");
        setCategoryId(data.category_id ?? "");
        setExistingMediaId(data.featured_image_id ?? null);

        const content = data.content;
        setBody(
          Array.isArray(content)
            ? content.join("\n\n")
            : typeof content === "string" ? content : ""
        );

        const media = Array.isArray(data.media)
          ? data.media[0]
          : data.media;

        if (media?.storage_path) {
          const { data: imageData } = supabase.storage
            .from("article-images")
            .getPublicUrl(media.storage_path);

          setExistingImageUrl(imageData.publicUrl);
          setImageAlt(media.alt_text ?? "");
          setImageCaption(media.caption ?? "");
          setImageCredit(media.credit ?? "");
        }
      } catch (err) {
        console.error("Article editor loading failed:", err);
        if (active) {
          setError(err instanceof Error ? err.message : "Could not load the editor.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadEditor();

    return () => {
      active = false;
    };
  }, [user, profile, id, isEditing]);

  function handleImageChange(file: File | null) {
    setError("");

    if (!file) {
      setSelectedImage(null);
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError("Choose a JPEG, PNG, WebP or AVIF image.");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError("The image must be 10 MB or smaller.");
      return;
    }

    setSelectedImage(file);
  }

  async function saveArticle(publish: boolean) {
    setError("");

    if (!user) {
      setError("Your login session has expired. Please sign in again.");
      return;
    }

    const cleanTitle = title.trim();
    const cleanSlug = makeSlug(slug || title);
    const paragraphs = body.split(/\n\s*\n/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean);

    if (!cleanTitle || !categoryId || paragraphs.length === 0) {
      setError("Please provide a headline, category and article body.");
      return;
    }

    if (!cleanSlug) {
      setError("Please provide a valid article URL slug.");
      return;
    }

    setSaving(true);

    try {
      const { data: author, error: authorError } = await supabase
        .from("authors")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (authorError) throw authorError;
      if (!author) throw new Error("Your newsroom author profile could not be found.");

      let featuredImageId = existingMediaId;

      if (selectedImage) {
        const safeFileName = selectedImage.name
          .toLowerCase()
          .replace(/[^a-z0-9.-]/g, "-");

        const storagePath = `${user.id}/${crypto.randomUUID()}-${safeFileName}`;

        const { error: uploadError } = await supabase.storage
          .from("article-images")
          .upload(storagePath, selectedImage, {
            cacheControl: "3600",
            upsert: false,
            contentType: selectedImage.type,
          });

        if (uploadError) throw uploadError;

        const { data: media, error: mediaError } = await supabase
          .from("media")
          .insert({
            file_name: selectedImage.name,
            storage_path: storagePath,
            alt_text: imageAlt.trim() || cleanTitle,
            caption: imageCaption.trim() || null,
            credit: imageCredit.trim() || null,
            uploaded_by: user.id,
          })
          .select("id")
          .single();

        if (mediaError) {
          await supabase.storage
            .from("article-images")
            .remove([storagePath]);

          throw mediaError;
        }

        featuredImageId = media.id;
      }

      const articleData = {
        title: cleanTitle,
        slug: cleanSlug,
        excerpt: excerpt.trim(),
        category_id: categoryId,
        content: paragraphs,
        featured_image_id: featuredImageId,
        status: publish ? "published" : "draft",
        published_at: publish ? new Date().toISOString() : null,
        ...(!isEditing ? {
          author_id: author.id,
          is_featured: false,
        } : {}),
      };

      if (isEditing) {
        const { error: updateError } = await supabase
          .from("articles")
          .update(articleData)
          .eq("id", id);

        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from("articles")
          .insert(articleData);

        if (insertError) throw insertError;
      }

      navigate("/dashboard/articles", {
        state: {
          message: publish
            ? "Article published successfully."
            : "Draft saved successfully.",
        },
      });
    } catch (err) {
      console.error("Article saving failed:", err);
      setError(err instanceof Error ? err.message : "Could not save the article.");
    } finally {
      setSaving(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void saveArticle(false);
  }

  if (loading) {
    return <main className="article-editor-page"><p>Loading editor...</p></main>;
  }

  return (
    <main className="article-editor-page">
      <header className="article-editor-header">
        <Link to="/dashboard" className="article-editor-brand">
          GROUP 13 <span>WEB</span>
        </Link>
        <nav>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/dashboard/articles">My articles</Link>
          <Link to="/">View website</Link>
        </nav>
      </header>

      <div className="article-editor-container">
        <div className="article-editor-heading">
          <p>GROUP 13 WEB / NEWSROOM</p>
          <h1>{isEditing ? "Edit article" : "Create an article"}</h1>
          <span>Write, review and publish your story.</span>
        </div>

        {error && <div className="article-editor-error" role="alert">{error}</div>}

        <form className="article-editor-form" onSubmit={handleSubmit}>
          <div className="article-editor-main">
            <label>
              Article headline *
              <input
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  if (!slugEdited) setSlug(makeSlug(event.target.value));
                }}
                placeholder="Enter your article headline"
                maxLength={180}
                required
              />
            </label>

            <label>
              Article URL slug *
              <input
                value={slug}
                onChange={(event) => {
                  setSlug(event.target.value);
                  setSlugEdited(true);
                }}
                placeholder="article-url-slug"
                required
              />
              <small>Used in the article's web address.</small>
            </label>

            <label>
              Article summary
              <textarea
                value={excerpt}
                onChange={(event) => setExcerpt(event.target.value)}
                placeholder="Write a short introduction to your story..."
                rows={4}
                maxLength={350}
              />
              <small>{excerpt.length}/350 characters</small>
            </label>

            <label>
              Article body *
              <textarea
                className="article-editor-body"
                value={body}
                onChange={(event) => setBody(event.target.value)}
                placeholder={"Write your full story here.\n\nSeparate paragraphs with a blank line."}
                rows={18}
                required
              />
              <small>Separate paragraphs with a blank line.</small>
            </label>
          </div>

          <aside className="article-editor-sidebar">
            <section>
              <h2>Publishing details</h2>
              <label>
                Category *
                <select
                  value={categoryId}
                  onChange={(event) => setCategoryId(event.target.value)}
                  required
                >
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
            </section>

            <section className="article-image-upload">
              <h2>Featured image</h2>

              {(imagePreview || existingImageUrl) && (
                <div className="article-image-preview">
                  <img
                    src={imagePreview || existingImageUrl}
                    alt="Featured image preview"
                  />
                </div>
              )}

              <label>
                Choose image
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={(event) => {
                    handleImageChange(event.target.files?.[0] ?? null);
                    event.target.value = "";
                  }}
                />
              </label>

              <small>JPEG, PNG, WebP or AVIF. Maximum size: 10 MB.</small>

              <label>
                Image alternative text
                <input
                  value={imageAlt}
                  onChange={(event) => setImageAlt(event.target.value)}
                  placeholder="Describe the image"
                />
              </label>

              <label>
                Image caption
                <input
                  value={imageCaption}
                  onChange={(event) => setImageCaption(event.target.value)}
                  placeholder="Optional caption"
                />
              </label>

              <label>
                Image credit
                <input
                  value={imageCredit}
                  onChange={(event) => setImageCredit(event.target.value)}
                  placeholder="Photographer or source"
                />
              </label>

              {selectedImage && (
                <button
                  type="button"
                  className="article-remove-image"
                  onClick={() => setSelectedImage(null)}
                >
                  Remove selected image
                </button>
              )}
            </section>

            <section className="article-editor-actions">
              <button type="submit" disabled={saving} className="article-save-draft">
                {saving ? "Saving..." : "Save as draft"}
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => void saveArticle(true)}
                className="article-publish"
              >
                {saving ? "Publishing..." : "Publish article"}
              </button>

              <Link to="/dashboard/articles" className="article-cancel">
                Cancel
              </Link>
            </section>
          </aside>
        </form>
      </div>
    </main>
  );
}

export default ArticleEditorPage;
