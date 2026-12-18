import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database, Json } from "@/integrations/supabase/types";
import { siteSchema, entrySchema, submissionSchema } from "./portfolio-content";

export const getPublicPortfolio = createServerFn({ method: "GET" }).handler(async () => {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const url = process.env["SUPABASE_URL"];
  if (!key || !url) throw new Error("Content is temporarily unavailable.");
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`)
          headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
  const [settings, entries, feedback] = await Promise.all([
    client.from("content_versions").select("content").eq("id", "published").single(),
    client.from("portfolio_entries").select("*").eq("published", true).order("sort_order"),
    client.rpc("list_public_feedback"),
  ]);
  if (settings.error || entries.error || feedback.error)
    throw new Error("Could not load portfolio content.");
  const content = siteSchema.parse(settings.data.content);
  const paths = [content.profilePath, ...entries.data.map((e) => e.image_path)].filter(Boolean);
  const images: Record<string, string> = {};
  if (paths.length) {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data } = await supabaseAdmin.storage
      .from("portfolio-media")
      .createSignedUrls([...new Set(paths)], 3600);
    for (const item of data ?? []) {
      if (item.path && item.signedUrl) {
        const parsed = new URL(item.signedUrl);
        images[item.path] =
          `${import.meta.env["VITE_SUPABASE_URL"]}${parsed.pathname}${parsed.search}`;
      }
    }
  }
  return { content, entries: entries.data, feedback: feedback.data, images };
});
export const submitMessage = createServerFn({ method: "POST" })
  .inputValidator((input) => submissionSchema.parse(input))
  .handler(async ({ data }) => {
    if (data.website) return { success: true };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const request = getRequest();
    const ip =
      request.headers.get("cf-connecting-ip") ?? request.headers.get("x-real-ip") ?? "unknown";
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip));
    const key = Array.from(new Uint8Array(digest), (v) => v.toString(16).padStart(2, "0")).join("");
    const limit = await supabaseAdmin.rpc("consume_form_limit", { _key: key });
    if (limit.error || !limit.data)
      throw new Error("Too many messages. Please try again in an hour.");
    const { website, ...values } = data;
    void website;
    const result = await supabaseAdmin.from("submissions").insert({ ...values, status: "pending" });
    if (result.error) throw new Error("Your message could not be saved. Please try again.");
    return { success: true };
  });
export const getAdminPortfolio = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (role.error || !role.data)
      throw new Error("This account is not authorized to manage the portfolio.");
    const [settings, entries, messages, profile] = await Promise.all([
      context.supabase.from("content_versions").select("*"),
      context.supabase.from("portfolio_entries").select("*").order("sort_order"),
      context.supabase
        .from("submissions")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500),
      context.supabase.from("profiles").select("*").eq("id", context.userId).single(),
    ]);
    if (settings.error || entries.error || messages.error || profile.error)
      throw new Error("Unable to load dashboard.");
    return {
      content: siteSchema.parse(
        settings.data.find((v) => v.id === "draft")?.content ??
          settings.data.find((v) => v.id === "published")?.content,
      ),
      entries: entries.data,
      messages: messages.data,
      profile: profile.data,
    };
  });
const mutationSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("saveContent"), content: siteSchema, publish: z.boolean() }),
  z.object({ action: z.literal("saveEntry"), entry: entrySchema }),
  z.object({ action: z.literal("deleteEntry"), id: z.string().uuid() }),
  z.object({
    action: z.literal("messageStatus"),
    id: z.string().uuid(),
    status: z.enum(["pending", "approved", "rejected", "hidden", "read"]),
  }),
  z.object({ action: z.literal("deleteMessage"), id: z.string().uuid() }),
  z.object({
    action: z.literal("saveProfile"),
    display_name: z.string().trim().max(100),
    avatar_path: z.string().max(500),
    preferences: z.record(z.string(), z.string()),
  }),
]);
export type ManagementInput = z.infer<typeof mutationSchema>;
export const managePortfolio = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => mutationSchema.parse(input))
  .handler(async ({ context, data }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (role.error || !role.data) throw new Error("Administrator access required.");
    let error: { message: string } | null = null;
    if (data.action === "saveContent") {
      const rows = [
        { id: "draft", content: data.content as Json, updated_at: new Date().toISOString() },
      ];
      if (data.publish)
        rows.push({
          id: "published",
          content: data.content as Json,
          updated_at: new Date().toISOString(),
        });
      ({ error } = await context.supabase.from("content_versions").upsert(rows));
    } else if (data.action === "saveEntry") {
      const { id, ...values } = data.entry;
      const result = id
        ? await context.supabase.from("portfolio_entries").update(values).eq("id", id)
        : await context.supabase.from("portfolio_entries").insert(values);
      error = result.error;
    } else if (data.action === "deleteEntry") {
      ({ error } = await context.supabase.from("portfolio_entries").delete().eq("id", data.id));
    } else if (data.action === "deleteMessage") {
      ({ error } = await context.supabase.from("submissions").delete().eq("id", data.id));
    } else if (data.action === "messageStatus") {
      if (data.status === "approved") {
        const row = await context.supabase
          .from("submissions")
          .select("consent,kind")
          .eq("id", data.id)
          .single();
        if (row.error || row.data.kind !== "feedback" || !row.data.consent)
          throw new Error("Only feedback with publication consent may be approved.");
      }
      ({ error } = await context.supabase
        .from("submissions")
        .update({ status: data.status })
        .eq("id", data.id));
    } else if (data.action === "saveProfile") {
      ({ error } = await context.supabase
        .from("profiles")
        .update({
          display_name: data.display_name,
          avatar_path: data.avatar_path,
          preferences: data.preferences,
        })
        .eq("id", context.userId));
    }
    if (error) throw new Error("Changes could not be saved. Please try again.");
    return { success: true };
  });
