import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { CheckCircle2, XCircle, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

const TYPE_LABELS = { article: "Article", resource: "Resource", tool: "Tool" };

const PROMOTE_TARGETS = {
  article: { entity: "ThoughtLeadership", label: "Thought Leadership", adminPath: "/AdminThoughtLeadership" },
  resource: { entity: "DigitalResource", label: "Tools & Resources", adminPath: "/AdminDigitalResources" },
  tool: { entity: "DigitalResource", label: "Tools & Resources", adminPath: "/AdminDigitalResources" },
};

export default function AdminDirectoryRequests() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("requested");

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["admin_directory_requests"],
    queryFn: () => base44.entities.MemberPost.list("-created_date", 500),
  });

  const visible = (filter === "all" ? posts : posts.filter((p) => p.directory_request_status === filter))
    .filter((p) => p.directory_request_status && p.directory_request_status !== "none");

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin_directory_requests"] });

  const promote = async (post) => {
    const target = PROMOTE_TARGETS[post.directory_request_type] || PROMOTE_TARGETS.article;
    const body = post.body || "";
    const title = body.split("\n")[0].slice(0, 120) || "Untitled";
    try {
      // Create a draft directory record from the post content
      await base44.entities[target.entity].create({
        title,
        slug: title.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").slice(0, 80),
        author_email: post.author_email,
        author_name: post.author_name,
        author_headshot: post.author_headshot || "",
        body: post.body,
        excerpt: post.body.slice(0, 200),
        featured_image: post.featured_image || "",
        status: "draft",
      });
      await base44.entities.MemberPost.update(post.id, { directory_request_status: "promoted" });
      toast.success(`Promoted to ${target.label} (draft)`);
      refresh();
    } catch (e) {
      toast.error("Could not promote — " + (e?.message || "unknown error"));
    }
  };

  const decline = async (post) => {
    await base44.entities.MemberPost.update(post.id, { directory_request_status: "declined" });
    toast.success("Request declined");
    refresh();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-black uppercase tracking-tight mb-1">Directory Requests</h1>
      <p className="text-black/50 text-sm mb-8">Member feed posts requesting to be added to the resource directory. Promoting creates a draft in the matching library for final review.</p>

      <div className="flex gap-2 mb-6">
        {["requested", "promoted", "declined", "all"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-full text-sm font-semibold border capitalize transition-colors ${
              filter === f ? "bg-black text-white border-black" : "bg-white text-black/60 border-black/10 hover:border-black/30"
            }`}
          >
            {f} {f !== "all" && `(${posts.filter((p) => p.directory_request_status === f).length})`}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {isLoading && <p className="text-black/40 text-sm">Loading...</p>}
        {!isLoading && visible.length === 0 && (
          <div className="text-center py-16 border-2 border-dashed border-black/10 rounded-xl text-black/40 text-sm">
            No directory requests in this view.
          </div>
        )}
        {visible.map((p) => (
          <div key={p.id} className="bg-white border rounded-2xl p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-[#144fd9] bg-[#12ccf7]/10 rounded-full px-2 py-0.5">
                    {TYPE_LABELS[p.directory_request_type] || "Article"}
                  </span>
                  <span className="text-[11px] text-black/30">{p.published_at ? formatDistanceToNow(new Date(p.published_at), { addSuffix: true }) : ""}</span>
                </div>
                <p className="text-sm font-semibold">{p.author_name}</p>
                <p className="text-sm text-black/70 mt-2 line-clamp-3 whitespace-pre-line">{p.body}</p>
                {p.featured_image && <img src={p.featured_image} alt="" className="mt-3 rounded-xl max-h-40 object-cover" />}
              </div>
              <div className="shrink-0 flex flex-col gap-2">
                {p.directory_request_status === "requested" ? (
                  <>
                    <Button size="sm" onClick={() => promote(p)} className="bg-green-600 hover:bg-green-700 h-8">
                      <CheckCircle2 className="w-4 h-4 mr-1" /> Promote
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => decline(p)} className="h-8">
                      <XCircle className="w-4 h-4 mr-1" /> Decline
                    </Button>
                  </>
                ) : (
                  <span className="text-[11px] font-semibold capitalize text-black/40">{p.directory_request_status}</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}