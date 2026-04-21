import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, BarChart2, Trash2, Edit2, TrendingUp } from "lucide-react";

export default function ImpactDashboardTab({ orgId, isOwner, metrics: initialMetrics }) {
  const queryClient = useQueryClient();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ metric_name: "", metric_value: "", description: "", year: "" });

  const { data: metrics = initialMetrics || [] } = useQuery({
    queryKey: ["org-impact-metrics", orgId],
    queryFn: () => base44.entities.OrgImpactMetric.filter({ org_id: orgId }, "-created_date"),
    initialData: initialMetrics
  });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (editingId) {
        return base44.entities.OrgImpactMetric.update(editingId, data);
      }
      return base44.entities.OrgImpactMetric.create({ ...data, org_id: orgId, metric_value: Number(data.metric_value) });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["org-impact-metrics", orgId] });
      setIsAdding(false);
      setEditingId(null);
      setFormData({ metric_name: "", metric_value: "", description: "", year: "" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.OrgImpactMetric.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["org-impact-metrics", orgId] })
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.metric_name || !formData.metric_value) return;
    saveMutation.mutate({
      ...formData,
      metric_value: Number(formData.metric_value)
    });
  };

  const handleEdit = (metric) => {
    setFormData({
      metric_name: metric.metric_name,
      metric_value: metric.metric_value.toString(),
      description: metric.description || "",
      year: metric.year || ""
    });
    setEditingId(metric.id);
    setIsAdding(true);
  };

  return (
    <div className="space-y-8 py-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-[#144fd9]" /> Impact Dashboard
          </h2>
          <p className="text-slate-500 mt-1 text-sm">Key metrics and statistics demonstrating our ecosystem impact.</p>
        </div>
        {isOwner && !isAdding && (
          <Button onClick={() => setIsAdding(true)} className="bg-[#144fd9] text-white hover:bg-[#144fd9]/90">
            <Plus className="w-4 h-4 mr-2" /> Add Metric
          </Button>
        )}
      </div>

      {isAdding && isOwner && (
        <form onSubmit={handleSubmit} className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-4">
          <h3 className="font-semibold">{editingId ? "Edit Metric" : "Add Impact Metric"}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1 block">Metric Name</label>
              <Input
                placeholder="e.g. Volunteers Reached"
                value={formData.metric_name}
                onChange={(e) => setFormData({ ...formData, metric_name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1 block">Value</label>
              <Input
                type="number"
                placeholder="e.g. 5000"
                value={formData.metric_value}
                onChange={(e) => setFormData({ ...formData, metric_value: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1 block">Year / Period (Optional)</label>
              <Input
                placeholder="e.g. 2025"
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs font-medium text-slate-600 mb-1 block">Description (Optional)</label>
              <Input
                placeholder="Brief context about this metric..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button type="button" variant="ghost" onClick={() => { setIsAdding(false); setEditingId(null); setFormData({ metric_name: "", metric_value: "", description: "", year: "" }); }}>
              Cancel
            </Button>
            <Button type="submit" disabled={saveMutation.isPending} className="bg-[#144fd9] text-white hover:bg-[#144fd9]/90">
              {saveMutation.isPending ? "Saving..." : "Save Metric"}
            </Button>
          </div>
        </form>
      )}

      {metrics.length === 0 && !isAdding ? (
        <div className="text-center py-12 bg-slate-50 rounded-2xl border border-slate-100">
          <BarChart2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">No impact metrics have been recorded yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {metrics.map((metric) => (
            <div key={metric.id} className="bg-white border border-slate-200 rounded-2xl p-6 relative group hover:border-[#144fd9]/30 transition-colors shadow-sm">
              {isOwner && (
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 bg-white shadow-sm border border-slate-100 rounded-md p-1 z-10">
                  <button onClick={() => handleEdit(metric)} className="p-1.5 text-slate-400 hover:text-[#144fd9] rounded">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => deleteMutation.mutate(metric.id)} className="p-1.5 text-slate-400 hover:text-red-500 rounded">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-[#144fd9]/10 text-[#144fd9] flex items-center justify-center shrink-0">
                  <BarChart2 className="w-5 h-5" />
                </div>
                <div>
                  {metric.year && <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">{metric.year}</span>}
                  <h3 className="text-sm font-semibold text-slate-700 leading-tight">{metric.metric_name}</h3>
                </div>
              </div>
              
              <div className="mt-4">
                <span className="text-3xl font-black text-slate-900 tracking-tight">
                  {metric.metric_value.toLocaleString()}
                </span>
              </div>
              
              {metric.description && (
                <p className="text-xs text-slate-500 mt-3 border-t border-slate-100 pt-3 line-clamp-2">
                  {metric.description}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}