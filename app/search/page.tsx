import PostCard from "@/components/blog/PostCard";
import { searchPosts } from "@/lib/posts";
import type { Post } from "@/types/post";
import { Search } from "lucide-react";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string | string[] };
}) {
  const value = searchParams.q;
  const query = (Array.isArray(value) ? value[0] : value)?.trim().slice(0, 100) ?? "";
  let results: Post[] | null = null;
  if (query) {
    try {
      results = await searchPosts(query);
    } catch (error) {
      console.error("[search] Could not load published posts", error);
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <p className="flex items-center gap-2 text-[13px] font-semibold tracking-[.7px] text-teal mb-3">
        <span className="block w-4 h-px bg-teal" />SEARCH
      </p>
      <h1 className="text-[30px] font-bold tracking-[-1.5px] text-ink mb-6">무엇이 궁금하세요?</h1>

      <form action="/search" method="get" role="search" className="flex gap-3 mb-8">
        <div className="relative flex-1">
          <label className="sr-only" htmlFor="site-search">검색어를 입력하세요</label>
          <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            key={query}
            id="site-search"
            name="q"
            type="search"
            defaultValue={query}
            maxLength={100}
            placeholder="검색어를 입력하세요"
            className="w-full pl-10 pr-4 py-3 text-sm border border-[#cfe6d8] rounded-[9px] focus:ring-2 focus:ring-teal-200 focus:border-teal"
          />
        </div>
        <button
          type="submit"
          className="px-6 py-3 bg-teal-dark text-white text-sm font-semibold rounded-[9px] hover:bg-teal transition-colors"
        >
          검색
        </button>
      </form>

      {query && results === null && (
        <p role="alert" className="text-center text-muted py-8">
          지금은 검색 결과를 불러올 수 없습니다. 잠시 후 다시 시도해 주세요.
        </p>
      )}
      {results !== null && (
        <div>
          <p className="text-sm text-gray-500 mb-4">
            <strong className="text-gray-900">"{query}"</strong> 검색 결과{" "}
            {results.length}개
          </p>
          {results.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {results.map((post) => (
                <PostCard key={post.slug} post={post} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-400">
              <p className="text-lg mb-2">검색 결과가 없습니다.</p>
              <p className="text-sm">다른 키워드로 검색해보세요.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
