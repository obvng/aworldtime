import { createPublicClient, hasSupabaseConfig } from "@/lib/supabase/server";
import { MAIN_PAGE_SEO } from "@/lib/main-page-seo";
import { z } from "zod";

export type PageSeo = {
  path: string;
  seo_title: string | null;
  meta_description: string | null;
  country_text: string | null;
  updated_at: string;
};

const mainPagePaths = new Set<string>(MAIN_PAGE_SEO.map((page) => page.path));

export const pageSeoSchema = z.object({
  path: z.string().refine((path) => mainPagePaths.has(path) || /^\/(?:world-clock|time-in)\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(path)),
  seo_title: z.string().trim().min(10).max(70),
  meta_description: z.string().trim().min(50).max(170),
  country_text: z.preprocess(
    (value) => typeof value === "string" && value.trim() ? value.trim() : null,
    z.string().min(40).max(5000).nullable(),
  ).default(null),
});

type SeoClient = {
  from: (table: string) => {
    upsert: (payload: Record<string, unknown>, options: { onConflict: string }) => {
      select: (columns: string) => {
        single: () => Promise<{ data: unknown; error: { message: string } | null }>;
      };
    };
  };
};

export async function persistPageSeo(client: SeoClient, input: z.input<typeof pageSeoSchema>) {
  const values = pageSeoSchema.parse(input);
  const { data, error } = await client
    .from("page_seo")
    .upsert(values, { onConflict: "path" })
    .select("path,seo_title,meta_description,country_text,updated_at")
    .single();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("The database did not return the saved SEO settings.");

  const saved = data as PageSeo;
  if (saved.path !== values.path || saved.seo_title !== values.seo_title || saved.meta_description !== values.meta_description || saved.country_text !== values.country_text) {
    throw new Error("The database returned different SEO settings after saving. Your changes were not applied.");
  }
  return saved;
}

export async function getPageSeo(path: string): Promise<PageSeo | null> {
  if (!hasSupabaseConfig()) return null;
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase.from("page_seo").select("path,seo_title,meta_description,country_text,updated_at").eq("path", path).maybeSingle();
    if (error) throw error;
    return data as PageSeo | null;
  } catch {
    return null;
  }
}

export async function listPageSeo(): Promise<PageSeo[]> {
  if (!hasSupabaseConfig()) return [];
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase.from("page_seo").select("path,seo_title,meta_description,country_text,updated_at");
    if (error) throw error;
    return (data ?? []) as PageSeo[];
  } catch {
    return [];
  }
}
