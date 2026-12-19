import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { createPublicClient as createClient } from "@/lib/supabase/public";
import RichContent from "@/components/RichContent";

// by page address, or by id for items saved before addresses existed
async function getNews(key: string) {
  const find = (column: "slug" | "id") => createClient().from("latest_updates_offers").select("*").eq(column, key).eq("type", "News").eq("is_published", true).maybeSingle();
  const bySlug = await find("slug");
  if (bySlug.data) return bySlug.data;
  return /^[0-9a-f-]{36}$/i.test(key) ? (await find("id")).data : null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const n = await getNews(slug);
  if (!n) return { title: "News not found" };
  const description = n.meta_description || n.description || undefined;
  return {
    title: n.title,
    description,
    alternates: { canonical: `/news/${slug}` },
    openGraph: { title: n.title, description, type: "article", images: n.image_url ? [n.image_url] : undefined },
  };
}

export default async function NewsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const n = await getNews(slug);
  if (!n) notFound();
  return (
    <article className="bg-warm-white pb-20">
      <div className="mx-auto max-w-3xl px-4 pt-8 sm:px-6">
        <Link href="/news" className="text-sm font-semibold text-ocean underline underline-offset-4">All news</Link>
        <h1 className="mt-4 text-balance font-heading text-[clamp(1.8rem,4.6vw,3rem)] leading-[1.1] text-ocean">{n.title}</h1>
        {n.date && <p className="mt-2 text-sm font-semibold text-charcoal/65">{n.date}</p>}
        {n.image_url && <img src={n.image_url} alt="" fetchPriority="high" className="mt-6 aspect-[16/9] w-full rounded-[26px] object-cover" />}
        <RichContent html={n.content || n.description} className="mt-8" />
      </div>
    </article>
  );
}
