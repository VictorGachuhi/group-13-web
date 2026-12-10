
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

interface Category {
  name: string;
  slug: string;
}

function SupabaseTest() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function testConnection() {
      console.log(
  "Supabase URL loaded by Vite:",
  import.meta.env.VITE_SUPABASE_URL
);

        const { data, error } = await supabase
        .from("categories")
        .select("name, slug")
        .order("name");

      if (error) {
        setError(error.message);
      } else {
        setCategories(data ?? []);
      }

      setLoading(false);
    }

    testConnection();
  }, []);

  return (
    <section style={{ padding: "24px", margin: "24px auto", maxWidth: "700px" }}>
      <h2>Supabase Connection Test</h2>

      {loading && <p>Connecting to Supabase...</p>}

      {error && (
        <p style={{ color: "red" }}>
          Connection failed: {error}
        </p>
      )}

      {!loading && !error && (
        <>
          <p style={{ color: "green" }}>
            Successfully connected to Supabase!
          </p>

          <h3>News categories ({categories.length})</h3>

          <ul>
            {categories.map((category) => (
              <li key={category.slug}>
                {category.name} — {category.slug}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export default SupabaseTest;
