import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  GraduationCap,
  Clock,
  Bookmark,
  CheckCircle,
  ExternalLink,
  Loader2,
  Sparkles,
} from "lucide-react";
import api from "@/lib/api";

export default function LearningHub() {
  const [articles, setArticles] = useState<any[]>([]);
  const [savedArticles, setSavedArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  const fetchArticles = async () => {
    try {
      const [aRes, sRes] = await Promise.all([
        api.get("/articles/"),
        api.get("/saved-articles/"),
      ]);
      setArticles(aRes.data?.results || aRes.data || []);
      setSavedArticles(sRes.data?.results || sRes.data || []);
    } catch (err) {
      console.error("Failed to load articles", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  const handleToggleBookmark = async (articleId: number) => {
    const existing = savedArticles.find((s) => s.article === articleId || s.article?.id === articleId);
    try {
      if (existing) {
        await api.delete(`/saved-articles/${existing.id}/`);
        setSavedArticles((prev) => prev.filter((s) => s.id !== existing.id));
      } else {
        const res = await api.post("/saved-articles/", { article: articleId });
        setSavedArticles((prev) => [...prev, res.data]);
      }
    } catch (err) {
      console.error("Failed to toggle bookmark", err);
    }
  };

  const handleToggleComplete = async (articleId: number) => {
    const existing = savedArticles.find((s) => s.article === articleId || s.article?.id === articleId);
    try {
      if (existing) {
        const res = await api.patch(`/saved-articles/${existing.id}/`, {
          is_completed: !existing.is_completed,
        });
        setSavedArticles((prev) =>
          prev.map((s) => (s.id === existing.id ? res.data : s))
        );
      } else {
        const res = await api.post("/saved-articles/", {
          article: articleId,
          is_completed: true,
        });
        setSavedArticles((prev) => [...prev, res.data]);
      }
    } catch (err) {
      console.error("Failed to toggle completion", err);
    }
  };

  const categories = ["ALL", ...Array.from(new Set(articles.map((a) => a.category).filter(Boolean)))];

  const filtered = articles.filter(
    (a) => selectedCategory === "ALL" || a.category === selectedCategory
  );

  return (
    <div className="space-y-6 pb-12 max-w-6xl">
      <div>
        <h1 className="text-[26px] font-bold text-[#26332C] tracking-tight leading-tight flex items-center gap-2">
          <GraduationCap className="w-6 h-6 text-[#315B43]" />
          Financial Learning Hub
        </h1>
        <p className="text-xs text-[#788078] mt-0.5">
          Curated guides, investing principles, and budgeting strategies
        </p>
      </div>

      {/* AI Recommendation Banner */}
      <Card className="p-4 bg-white border-l-2 border-[#315B43] border border-[#E8E8DF] rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-[#EBF0EA] text-[#315B43] flex items-center justify-center shrink-0">
          <Sparkles className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-xs font-bold text-[#26332C]">Curated Financial Knowledge</h2>
          <p className="text-xs text-[#788078] mt-0.5">
            Boost financial acumen with verified materials from Zerodha Varsity, Investopedia, and modern personal finance experts.
          </p>
        </div>
      </Card>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`text-xs px-3 py-1 rounded-full font-medium transition-colors ${
              selectedCategory === cat
                ? "bg-[#315B43] text-white shadow-2xs font-semibold"
                : "bg-white border border-[#E8E8DF] text-[#788078] hover:border-[#879B83] hover:text-[#26332C]"
            }`}
          >
            {cat === "ALL" ? "All Topics" : cat}
          </button>
        ))}
      </div>

      {/* Articles Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-12 gap-2">
          <Loader2 className="w-6 h-6 animate-spin text-[#315B43]" />
          <span className="text-xs text-[#788078]">Loading learning library...</span>
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((art) => {
            const saved = savedArticles.find(
              (s) => s.article === art.id || s.article?.id === art.id
            );
            const isBookmarked = !!saved;
            const isCompleted = saved?.is_completed;

            return (
              <Card
                key={art.id}
                className="p-4 bg-white rounded-xl border border-[#E8E8DF] shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col justify-between hover:border-[#D7D7CE] transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#F6F5F0] border border-[#E8E8DF] text-[#26332C]">
                      {art.category || "General"}
                    </span>
                    <div className="flex items-center gap-1 text-[11px] text-[#788078]">
                      <Clock className="w-3 h-3" />
                      {art.reading_time_min} min read
                    </div>
                  </div>

                  <h3 className="font-bold text-sm text-[#26332C] leading-snug line-clamp-2 mb-2">
                    {art.title}
                  </h3>
                </div>

                <div className="pt-3 border-t border-[#E8E8DF]/70 mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleToggleBookmark(art.id)}
                      className={`p-1.5 rounded-md border transition-colors ${
                        isBookmarked
                          ? "bg-[#FDF9F0] border-[#D5A14C]/30 text-[#D5A14C]"
                          : "border-[#E8E8DF] text-[#788078] hover:text-[#26332C]"
                      }`}
                      title={isBookmarked ? "Bookmarked" : "Bookmark article"}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => handleToggleComplete(art.id)}
                      className={`p-1.5 rounded-md border transition-colors ${
                        isCompleted
                          ? "bg-[#EBF0EA] border-[#DEE6DC] text-[#438568]"
                          : "border-[#E8E8DF] text-[#788078] hover:text-[#26332C]"
                      }`}
                      title={isCompleted ? "Marked as completed" : "Mark completed"}
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    asChild
                    className="border-[#E8E8DF] text-[#26332C] hover:bg-[#F6F5F0] gap-1 text-xs h-7 px-2.5"
                  >
                    <a href={art.url} target="_blank" rel="noopener noreferrer">
                      Read <ExternalLink className="w-3 h-3 text-[#788078]" />
                    </a>
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="p-8 text-center bg-white rounded-xl border border-[#E8E8DF]">
          <p className="text-xs text-[#788078]">No articles available in this category.</p>
        </Card>
      )}
    </div>
  );
}
