import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { CheckCircle2, Trash2, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const FILTERS = [
  { key: "draft", label: "Pending Review" },
  { key: "published", label: "Published" },
  { key: "all", label: "All" },
];

export default function AdminThoughtLeadership() {
  const [filter, setFilter] = useState("draft");
  const queryClient = useQueryClient();

  const { data: articles = [], isLoading } = useQuery({
    queryKey: ["admin_thought_leadership"],
    queryFn: () => base44.entities.ThoughtLeadership.list("-created_date", 500),
  });

  const visible = filter === "all" ? articles : articles.filter((a) => a.status === filter);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin_thought_leadership"] });

  const setStatus = async (id, status) => {
    const patch = { status };
    if (status === "published") patch.published_at = new Date().toISOString();
    await base44.entities.ThoughtLeadership.update(id, patch);
    toast.success(status === "published" ? "Article published" : "Article moved to draft");
    refresh();
  };

  const remove = async (id) => {
    if (!confirm("Delete this article permanently?")) return;
    await base44.entities.ThoughtLeadership.delete(id);
    toast.success("Article deleted");
    refresh();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight">Thought Leadership</h1>
          <p className="text-black/50 text-sm mt-1">Review member-submitted articles and publish them to the Resources library.</p>
        </div>
        <Link to="/SubmitArticle">
          <Button className="bg-[#12ccf7] text-black rounded-full">+ New Article</Button>
        </Link>
      </div>

      <div className="flex gap-2 mb-6">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
              filter === f.key ? "bg-black text-white border-black" : "bg-white text-black/60 border-black/10 hover:border-black/30"
            }`}
          >
            {f.label} {f.key !== "all" && `(${articles.filter((a) => a.status === f.key).length})`}
          </button>
        ))}
      </div>

      <div className="bg-white border rounded-2xl overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="p-4 font-semibold text-black/60">Article</th>
              <th className="p-4 font-semibold text-black/60">Author</th>
              <th className="p-4 font-semibold text-black/60">Category</th>
              <th className="p-4 font-semibold text-black/60">Status</th>
              <th className="p-4 font-semibold text-black/60 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {visible.map((a) => (
              <tr key={a.id}>
                <td className="p-4 max-w-xs">
                  <Link to={`/ThoughtLeadershipDetail?id=${a.id}`} className="font-bold text-[#144fd9] hover:underline line-clamp-2">
                    {a.title}
                  </Link>
                  {a.excerpt && <p className="text-xs text-black/50 mt-1 line-clamp-2">{a.excerpt}</p>}
                </td>
                <td className="p-4 whitespace-nowrap">
                  <span className="font-medium">{a.author_name}</span>
                  {a.author_title && <><br /><span className="text-xs text-black/50">{a.author_title}</span></>}
                </td>
                <td className="p-4 whitespace-nowrap capitalize">{a.category}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                    a.status === "published" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                  }`}>
                    {a.status === "published" ? "Published" : "Pending"}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex items-center justify-end gap-2">
                    {a.status === "draft" ? (
                      <Button size="sm" onClick={() => setStatus(a.id, "published")} className="bg-green-600 hover:bg-green-700">
                        <CheckCircle2 className="w-4 h-4 mr-1" /> Publish
                      </Button>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => setStatus(a.id, "draft")}>
                        <EyeOff className="w-4 h-4 mr-1" /> Unpublish
                      </Button>
                    )}
                    <Button size="sm" variant="outline" asChild>
                      <Link to={`/ThoughtLeadershipDetail?id=${a.id}`}><Eye className="w-4 h-4" /></Link>
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => remove(a.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {isLoading && (
              <tr><td colSpan="5" className="p-8 text-center text-black/50">Loading...</td></tr>
            )}
            {!isLoading && visible.length === 0 && (
              <tr><td colSpan="5" className="p-8 text-center text-black/50">No articles in this view.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}