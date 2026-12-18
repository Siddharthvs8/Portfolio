import { createClient } from "@supabase/supabase-js";
import { initialContent } from "../src/lib/portfolio-content";
const url = process.env["SUPABASE_URL"];
const key = process.env["SUPABASE_SERVICE_ROLE_KEY"];
if (!url || !key) throw new Error("Supply server-side backend environment variables.");
const client = createClient(url, key, {
  auth: { persistSession: false },
  global: {
    fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_")) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    },
  },
});
const { error } = await client.from("content_versions").upsert(
  [
    { id: "published", content: initialContent },
    { id: "draft", content: initialContent },
  ],
  { onConflict: "id", ignoreDuplicates: true },
);
if (error) throw new Error(error.message);
console.log("Initial portfolio content saved.");
