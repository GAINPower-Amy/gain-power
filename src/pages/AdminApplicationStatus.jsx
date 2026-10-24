import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import ApplicationStatusSummary from "@/components/admin/ApplicationStatusSummary";
import PendingApplicationRow from "@/components/admin/PendingApplicationRow";

const PAGE_SIZE = 25;

export default function AdminApplicationStatus() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [pendingItems, setPendingItems] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    base44.auth.me().then((user) => {
      if (user?.role !== "admin") base44.auth.redirectToLogin();
      else setIsAdmin(true);
    });
  }, []);

  const { data: counts = {}, isLoading: countsLoading } = useQuery({
    queryKey: ["application-status-counts"],
    queryFn: async () => {
      const [pending, approved, denied] = await Promise.all([
        base44.entities.AccessApplication.count({ status: "pending" }),
        base44.entities.AccessApplication.count({ status: "approved" }),
        base44.entities.AccessApplication.count({ status: "denied" }),
      ]);
      return { pending, approved, denied, total: pending + approved + denied };
    },
    enabled: isAdmin,
  });

  // Oldest first, so whoever has been waiting longest is flagged at the top.
  const { data: firstPage, isLoading: listLoading } = useQuery({
    queryKey: ["application-status-pending"],
    queryFn: () => base44.entities.AccessApplication.filter(
      { status: "pending" },
      { sort: "created_date", limit: PAGE_SIZE }
    ),
    enabled: isAdmin,
  });

  useEffect(() => {
    setPendingItems(firstPage?.items || []);
    setCursor(firstPage?.next_cursor || null);
  }, [firstPage]);

  const loadMore = async () => {
    if (!cursor) return;
    setLoadingMore(true);
    try {
      const next = await base44.entities.AccessApplication.filter(
        { status: "pending" },
        { sort: "created_date", limit: PAGE_SIZE, cursor }
      );
      setPendingItems((prev) => [...prev, ...(next.items || [])]);
      setCursor(next.next_cursor || null);
    } finally {
      setLoadingMore(false);
    }
  };

  if (!isAdmin) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Application Status</h1>
          <p className="text-slate-500 mt-2">Where every access application stands right now.</p>
        </div>
        <Link to="/AdminApplications">
          <Button className="gap-2">
            Open review queue <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>

      <ApplicationStatusSummary counts={counts} loading={countsLoading} />

      <div className="mt-10">
        <div className="flex items-baseline justify-between mb-3">
          <h2 className="text-lg font-bold tracking-tight">Still pending review</h2>
          {!listLoading && pendingItems.length > 0 && (
            <span className="text-sm text-slate-500">Oldest first</span>
          )}
        </div>

        {listLoading ? (
          <div className="flex items-center justify-center h-40 bg-white rounded-2xl border border-slate-200">
            <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
          </div>
        ) : pendingItems.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
            <Inbox className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium">Nothing waiting</h3>
            <p className="text-slate-500">Every application has been reviewed.</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            {pendingItems.map((application) => (
              <PendingApplicationRow key={application.id} application={application} />
            ))}
          </div>
        )}

        {cursor && (
          <div className="text-center mt-4">
            <Button variant="outline" onClick={loadMore} disabled={loadingMore}>
              {loadingMore ? "Loading…" : "Load more"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}