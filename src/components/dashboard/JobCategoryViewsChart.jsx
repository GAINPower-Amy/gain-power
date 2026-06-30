import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingUp } from "lucide-react";

export default function JobCategoryViewsChart() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalViews, setTotalViews] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        const res = await base44.functions.invoke("getJobViewCategories", {});
        setData(res.data.categories || []);
        setTotalViews(res.data.totalViews || 0);
      } catch (err) {
        setError(err.message || "Failed to load chart data");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="border border-black/8 rounded-xl p-6 mb-8 bg-white">
        <div className="h-8 w-8 mx-auto border-2 border-black/20 border-t-black rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="border border-black/8 rounded-xl p-6 mb-8 bg-white text-red-500 text-sm">
        {error}
      </div>
    );
  }

  if (!data.length) return null;

  return (
    <div className="border border-black/8 rounded-xl p-6 mb-8 bg-white">
      <div className="flex items-center gap-2 mb-1">
        <TrendingUp className="w-5 h-5 text-[#144fd9]" />
        <h2 className="text-lg font-bold">Job Views by Category</h2>
      </div>
      <p className="text-xs text-black/40 mb-4">
        Which job categories members view most — a signal of member interests. {totalViews.toLocaleString()} total views tracked.
      </p>
      <div className="h-[400px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 10, right: 30, top: 5, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
            <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} allowDecimals={false} />
            <YAxis type="category" dataKey="category" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#6b7280' }} width={160} />
            <Tooltip cursor={{ fill: '#f3f4f6' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            <Bar dataKey="views" name="Views" fill="#144fd9" radius={[0, 4, 4, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}