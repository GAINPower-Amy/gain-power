import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link, Navigate } from "react-router-dom";
import { createPageUrl } from "../utils";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import moment from "moment";

export default function AdminJobOrders() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(u => setUser(u));
  }, []);

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["admin-job-orders"],
    queryFn: () => base44.entities.JobOrder.list("-created_date", 500),
  });

  const { data: coupons = [] } = useQuery({
    queryKey: ["admin-job-free-coupons"],
    queryFn: () => base44.entities.Coupon.filter({ discount_type: "free", status: "active" }),
  });

  if (!user) return null;
  if (user.role !== "admin") return <Navigate to="/" />;

  // Calculate base posts per org
  const basePostsPerOrg = {};
  orders.forEach(o => {
    if (o.status === "completed" && o.product_title === "30-Day Job Posting") {
      basePostsPerOrg[o.org_id] = (basePostsPerOrg[o.org_id] || 0) + 1;
    }
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Admin: Job Orders</h1>
        <div className="flex gap-4">
          <Link to={createPageUrl("AdminJobs")} className="text-sm text-black/50 hover:underline">
            Manage Jobs
          </Link>
          <Link to={createPageUrl("AdminDashboard")} className="text-sm text-black/50 hover:underline">
            Back to Admin Dashboard
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-xl border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Org Name</TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Base Posts Count</TableHead>
              <TableHead>Unredeemed Promo</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((o) => {
              const unredeemedCoupon = coupons.find(c => c.code.includes(o.org_id.slice(-6).toUpperCase()));
              return (
                <TableRow key={o.id}>
                  <TableCell className="font-medium">{o.org_name || "-"}</TableCell>
                  <TableCell>{o.product_title}</TableCell>
                  <TableCell>${(o.amount_cents / 100).toFixed(2)}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={o.status === 'completed' ? 'border-green-500 text-green-700 bg-green-50' : o.status === 'failed' ? 'border-red-500 text-red-700 bg-red-50' : ''}>
                      {o.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{basePostsPerOrg[o.org_id] || 0} completed</TableCell>
                  <TableCell>
                    {unredeemedCoupon ? (
                      <Badge className="bg-[#bffa30] text-black">JOBFREE-{o.org_id.slice(-6).toUpperCase()}</Badge>
                    ) : "-"}
                  </TableCell>
                  <TableCell className="text-sm text-black/60">
                    {moment(o.created_date).format("MMM D, YYYY")}
                  </TableCell>
                </TableRow>
              );
            })}
            {orders.length === 0 && !isLoading && (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-10 text-black/50">No orders found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}