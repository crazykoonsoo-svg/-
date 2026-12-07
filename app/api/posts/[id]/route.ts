export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from "next/server";
import { isDeepStrictEqual } from "node:util";
import { createClient } from "@supabase/supabase-js";
import { publicationTime } from "@/lib/publication";
import { getPostExtraFields } from "@/lib/post-extra-fields";
import { updatePublicPostCaches } from "@/lib/post-publication-effects";

function getSupabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) throw new Error("Supabase 환경변수가 설정되지 않았습니다.");
  return createClient(url, key);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    let extraFields;
    try {
      if (!body || typeof body !== "object" || Array.isArray(body)) throw new TypeError("잘못된 수정 요청입니다.");
      extraFields = getPostExtraFields(body);
    } catch (error) {
      return NextResponse.json({ error: (error as Error).message }, { status: 400 });
    }
    const supabase = getSupabase();
    const { data: current, error: readError } = await supabase.from("posts")
      .select("*").eq("id", params.id).single();
    if (readError) throw readError;
    const now = new Date().toISOString();
    let publishedAt;
    try { publishedAt = publicationTime(current, body.status, body.publishedAt, now); }
    catch (error) { return NextResponse.json({ error: (error as Error).message }, { status: 400 }); }
    const changes = {
      published_at: publishedAt,
      ...extraFields,
      title: body.title, slug: body.slug, excerpt: body.excerpt,
      content: body.content, category: body.category, tags: body.tags,
      cover_image: body.coverImage, cover_image_alt: body.coverImageAlt,
      status: body.status, meta_title: body.metaTitle,
      meta_description: body.metaDescription,
    };
    const edited = Object.entries(changes).some(([field, value]) => {
      if (value === undefined || isDeepStrictEqual(value, current[field])) return false;
      if (field === "published_at" && typeof value === "string" && typeof current[field] === "string") {
        return Date.parse(value) !== Date.parse(current[field]);
      }
      return true;
    });
    if (!edited) return NextResponse.json({ post: current });

    const { data, error } = await supabase.from("posts")
      .update({ ...changes, updated_at: now }).eq("id", params.id).select().single();
    if (error) throw error;
    await updatePublicPostCaches(current, data);
    return NextResponse.json({ post: data });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase.from("posts").delete().eq("id", params.id)
      .select("slug,status,canonical_url").maybeSingle();
    if (error) throw error;
    await updatePublicPostCaches(data, null);
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
