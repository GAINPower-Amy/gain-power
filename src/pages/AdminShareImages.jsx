import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import PageMeta from "@/components/shared/PageMeta";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Image as ImageIcon, Sparkles, Copy, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  syncOrgShareImage,
  syncPostShareImage,
  syncJobShareImage,
  syncDirectoryShareImage,
  DIRECTORY_PAGES
} from "@/utils/syncShareImage";

export default function AdminShareImages() {
  const queryClient = useQueryClient();
  const [progress, setProgress] = useState({ active: false, done: 0, total: 0, current: "", errors: [] });
  const [dirUrls, setDirUrls] = useState({});
  const [dirBusy, setDirBusy] = useState(null);
  const [copied, setCopied] = useState(null);

  const orgsQ = useQuery({
    queryKey: ["share-img-orgs"],
    queryFn: () => base44.entities.Organization.filter({ listing_status: "public" }, "-org_name", 500)
  });
  const postsQ = useQuery({
    queryKey: ["share-img-posts"],
    queryFn: () => base44.entities.Post.filter({ status: "published" }, "-published_at", 500)
  });
  const jobsQ = useQuery({
    queryKey: ["share-img-jobs"],
    queryFn: () => base44.entities.Job.filter({ status: "published" }, "-published_at", 500)
  });

  const orgs = orgsQ.data || [];
  const posts = postsQ.data || [];
  const jobs = jobsQ.data || [];
  const orgsMissing = orgs.filter((o) => !o.share_image);
  const postsMissing = posts.filter((p) => !p.share_image);
  const jobsMissing = jobs.filter((j) => !j.share_image);

  async function runBatch(items, syncFn, labelFn, doneMsg) {
    if (!items.length) {
      toast.info("Nothing to generate — all set.");
      return;
    }
    setProgress({ active: true, done: 0, total: items.length, current: "", errors: [] });
    const errors = [];
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      setProgress((p) => ({ ...p, current: labelFn(it) }));
      try {
        await syncFn(it);
      } catch (e) {
        errors.push(`${labelFn(it)}: ${e?.message || "unknown"}`);
      }
      setProgress((p) => ({ ...p, done: i + 1 }));
    }
    setProgress({ active: false, done: items.length, total: items.length, current: "", errors });
    await queryClient.invalidateQueries({ queryKey: ["share-img-orgs"] });
    await queryClient.invalidateQueries({ queryKey: ["share-img-posts"] });
    await queryClient.invalidateQueries({ queryKey: ["share-img-jobs"] });
    const ok = items.length - errors.length;
    toast.success(`${doneMsg}: ${ok}/${items.length} generated`);
  }

  async function genDirectory(page) {
    setDirBusy(page.slug);
    try {
      const url = await syncDirectoryShareImage(page.label, page.subtitle);
      setDirUrls((m) => ({ ...m, [page.slug]: url }));
      toast.success(`${page.label} image generated`);
    } catch (e) {
      toast.error(`Failed: ${e?.message || "unknown"}`);
    } finally {
      setDirBusy(null);
    }
  }

  const copy = (url) => {
    navigator.clipboard.writeText(url);
    setCopied(url);
    setTimeout(() => setCopied(null), 1500);
  };

  const pct = progress.total ? Math.round((progress.done / progress.total) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <PageMeta title="Share Images | GAIN Power" />
      <div className="mb-8">
        <h1 className="text-2xl font-black uppercase tracking-tight flex items-center gap-2">
          <ImageIcon className="w-6 h-6" /> Branded Share Images
        </h1>
        <p className="text-sm text-black/50 mt-1">
          Auto-generate branded 1200×627 social share images for organization profiles, news posts, and directory pages.
        </p>
      </div>

      {progress.active && (
        <div className="rounded-2xl border border-black/10 bg-black/[0.02] p-5 mb-8">
          <div className="flex items-center justify-between text-sm font-semibold mb-2">
            <span>Generating…</span>
            <span>{progress.done}/{progress.total}</span>
          </div>
          <div className="h-2 rounded-full bg-black/10 overflow-hidden">
            <div className="h-full bg-[#12ccf7] transition-all" style={{ width: `${pct}%` }} />
          </div>
          <p className="text-xs text-black/50 mt-2 truncate">{progress.current}</p>
        </div>
      )}

      {!progress.active && progress.errors.length > 0 && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 mb-8 text-xs text-red-700">
          <p className="font-semibold mb-1">{progress.errors.length} error(s):</p>
          <ul className="list-disc pl-4 space-y-0.5">
            {progress.errors.slice(0, 8).map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        </div>
      )}

      <Tabs defaultValue="orgs">
        <TabsList className="mb-6">
          <TabsTrigger value="orgs">Organizations</TabsTrigger>
          <TabsTrigger value="jobs">Jobs</TabsTrigger>
          <TabsTrigger value="posts">News Posts</TabsTrigger>
          <TabsTrigger value="directory">Directory Pages</TabsTrigger>
        </TabsList>

        <TabsContent value="orgs">
          <SectionCard
            title="Organization Profiles"
            description="Public-listed organizations missing a share image."
            total={orgs.length}
            missing={orgsMissing.length}
            loading={orgsQ.isLoading}
            onGenerate={() => runBatch(orgsMissing, syncOrgShareImage, (o) => o.org_name, "Org share images")}
            onRegenerate={() => runBatch(orgs, syncOrgShareImage, (o) => o.org_name, "Org share images")}
            busy={progress.active}
            labelFn={(o) => o.org_name}
            items={orgs}
            missingItems={orgsMissing}
          />
        </TabsContent>

        <TabsContent value="jobs">
          <SectionCard
            title="Job Listings"
            description="Published jobs missing a share image — uses the employer org's logo & cover."
            total={jobs.length}
            missing={jobsMissing.length}
            loading={jobsQ.isLoading}
            onGenerate={() => runBatch(jobsMissing, syncJobShareImage, (j) => j.title, "Job share images")}
            onRegenerate={() => runBatch(jobs, syncJobShareImage, (j) => j.title, "Job share images")}
            busy={progress.active}
            labelFn={(j) => j.title}
            items={jobs}
            missingItems={jobsMissing}
          />
        </TabsContent>

        <TabsContent value="posts">
          <SectionCard
            title="News Posts"
            description="Published posts missing a share image."
            total={posts.length}
            missing={postsMissing.length}
            loading={postsQ.isLoading}
            onGenerate={() => runBatch(postsMissing, syncPostShareImage, (p) => p.title, "Post share images")}
            onRegenerate={() => runBatch(posts, syncPostShareImage, (p) => p.title, "Post share images")}
            busy={progress.active}
            labelFn={(p) => p.title}
            items={posts}
            missingItems={postsMissing}
          />
        </TabsContent>

        <TabsContent value="directory">
          <div className="rounded-2xl border border-black/10 overflow-hidden">
            <div className="px-5 py-3 border-b border-black/10 bg-black/[0.02]">
              <h2 className="font-bold text-sm uppercase tracking-wide">Directory List Pages</h2>
              <p className="text-xs text-black/50 mt-0.5">Static branded images for directory landing pages. Generate once, then copy the URL into your OG meta config.</p>
            </div>
            <ul className="divide-y divide-black/5">
              {DIRECTORY_PAGES.map((page) => (
                <li key={page.slug} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4">
                  <div>
                    <p className="font-semibold text-sm">{page.label}</p>
                    <p className="text-xs text-black/50">{page.subtitle}</p>
                    {dirUrls[page.slug] && (
                      <div className="flex items-center gap-2 mt-2">
                        <code className="text-[11px] text-black/60 bg-black/5 px-2 py-1 rounded truncate max-w-[320px]">{dirUrls[page.slug]}</code>
                        <Button size="sm" variant="ghost" className="h-6 px-2" onClick={() => copy(dirUrls[page.slug])}>
                          {copied === dirUrls[page.slug] ? <Check className="w-3 h-3 text-green-600" /> : <Copy className="w-3 h-3" />}
                        </Button>
                      </div>
                    )}
                  </div>
                  <Button size="sm" variant="outline" disabled={dirBusy === page.slug || progress.active} onClick={() => genDirectory(page)} className="rounded-full shrink-0">
                    {dirBusy === page.slug ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 mr-1" />}
                    {dirUrls[page.slug] ? "Regenerate" : "Generate"}
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function SectionCard({ title, description, total, missing, loading, onGenerate, onRegenerate, busy, labelFn, items, missingItems }) {
  return (
    <div className="rounded-2xl border border-black/10 overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3 border-b border-black/10 bg-black/[0.02]">
        <div>
          <h2 className="font-bold text-sm uppercase tracking-wide">{title}</h2>
          <p className="text-xs text-black/50 mt-0.5">{description}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" disabled={busy || loading || !missing} onClick={onGenerate} className="rounded-full bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90">
            <Sparkles className="w-3.5 h-3.5 mr-1" />Generate {missing} missing
          </Button>
          <Button size="sm" variant="outline" disabled={busy || loading || !total} onClick={onRegenerate} className="rounded-full">
            Regenerate all ({total})
          </Button>
        </div>
      </div>
      {loading ? (
        <div className="p-8 text-center text-black/40 text-sm">Loading…</div>
      ) : !total ? (
        <div className="p-8 text-center text-black/40 text-sm">No records found.</div>
      ) : (
        <div className="max-h-[420px] overflow-y-auto">
          <ul className="divide-y divide-black/5">
            {items.slice(0, 100).map((it) => {
              const has = it.share_image;
              return (
                <li key={it.id} className="flex items-center justify-between gap-3 px-5 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{labelFn(it)}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${has ? "bg-green-50 text-green-600" : "bg-amber-50 text-amber-600"}`}>
                    {has ? "Has image" : "Missing"}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}