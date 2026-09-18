import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { DollarSign, Filter, Info, Shield, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const JOB_FUNCTIONS = [
  { value: "organizing", label: "Organizing & Field" },
  { value: "communications", label: "Communications & Digital" },
  { value: "fundraising", label: "Fundraising & Finance" },
  { value: "data_analytics", label: "Data & Analytics" },
  { value: "management", label: "Management & Strategy" },
  { value: "legal", label: "Legal & Compliance" },
  { value: "other", label: "Other" },
];

export default function SalaryBenchmarking() {
  const queryClient = useQueryClient();
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [filterFunction, setFilterFunction] = useState("all");
  const [filterExp, setFilterExp] = useState("all");

  const [formData, setFormData] = useState({
    job_title: "",
    job_function: "",
    years_of_experience: "",
    salary: "",
    location: "",
    location_type: "",
    org_type: ""
  });

  const { data: reports = [], isLoading } = useQuery({
    queryKey: ["salary-reports"],
    queryFn: () => base44.entities.SalaryReport.filter({ status: "approved" }, "-created_date", 1000)
  });

  const submitMutation = useMutation({
    mutationFn: (data) => base44.entities.SalaryReport.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["salary-reports"] });
      toast.success("Anonymous salary report submitted successfully.");
      setIsSubmitOpen(false);
      setFormData({
        job_title: "", job_function: "", years_of_experience: "", salary: "", location: "", location_type: "", org_type: ""
      });
    },
    onError: (err) => toast.error("Failed to submit report: " + err.message)
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.job_title || !formData.job_function || !formData.salary || !formData.years_of_experience) {
      toast.error("Please fill in all required fields.");
      return;
    }
    submitMutation.mutate({
      ...formData,
      salary: parseFloat(formData.salary),
      years_of_experience: parseInt(formData.years_of_experience)
    });
  };

  const filteredReports = useMemo(() => {
    return reports.filter(r => {
      if (filterFunction !== "all" && r.job_function !== filterFunction) return false;
      if (filterExp !== "all") {
        if (filterExp === "0-2" && r.years_of_experience > 2) return false;
        if (filterExp === "3-5" && (r.years_of_experience < 3 || r.years_of_experience > 5)) return false;
        if (filterExp === "6-10" && (r.years_of_experience < 6 || r.years_of_experience > 10)) return false;
        if (filterExp === "11+" && r.years_of_experience < 11) return false;
      }
      return true;
    });
  }, [reports, filterFunction, filterExp]);

  const stats = useMemo(() => {
    if (filteredReports.length === 0) return { avg: 0, median: 0, min: 0, max: 0, count: 0 };
    const salaries = filteredReports.map(r => r.salary).sort((a, b) => a - b);
    const sum = salaries.reduce((a, b) => a + b, 0);
    const avg = Math.round(sum / salaries.length);
    const median = salaries[Math.floor(salaries.length / 2)];
    return {
      avg,
      median,
      min: salaries[0],
      max: salaries[salaries.length - 1],
      count: salaries.length
    };
  }, [filteredReports]);

  // Group salaries into bins for the chart
  const chartData = useMemo(() => {
    if (filteredReports.length === 0) return [];
    
    // Create bins from min to max
    const min = Math.floor(stats.min / 10000) * 10000;
    const max = Math.ceil(stats.max / 10000) * 10000;
    const step = Math.max(10000, Math.round((max - min) / 8 / 10000) * 10000);
    
    const bins = {};
    for (let i = min; i <= max + step; i += step) {
      bins[i] = { range: `$${i/1000}k - $${(i+step)/1000}k`, count: 0, value: i };
    }
    
    filteredReports.forEach(r => {
      const binKey = Math.floor(r.salary / step) * step;
      if (bins[binKey]) bins[binKey].count++;
    });

    return Object.values(bins).filter(b => b.count > 0 || b.value >= min && b.value <= max).sort((a,b) => a.value - b.value);
  }, [filteredReports, stats]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold uppercase tracking-wider mb-4">
            <Shield className="w-3.5 h-3.5" /> 100% Anonymous
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-black mb-4 tracking-tight">Salary Benchmarking</h1>
          <p className="text-lg text-black/60 leading-relaxed">
            Empowering the progressive movement with transparent, community-sourced compensation data. Better data means better negotiation for everyone.
          </p>
        </div>
        
        <Dialog open={isSubmitOpen} onOpenChange={setIsSubmitOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="bg-[#144fd9] text-white hover:bg-[#144fd9]/90 shrink-0">
              <Plus className="w-5 h-5 mr-2" /> Share Your Salary
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Contribute Anonymously</DialogTitle>
              <DialogDescription>
                Your submission is completely anonymous. It will be aggregated with other data to help the community.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-xs font-semibold mb-1 block">Job Title *</label>
                  <Input required placeholder="e.g. Deputy Field Director" value={formData.job_title} onChange={e => setFormData({...formData, job_title: e.target.value})} />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="text-xs font-semibold mb-1 block">Function *</label>
                  <Select required value={formData.job_function} onValueChange={v => setFormData({...formData, job_function: v})}>
                    <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                    <SelectContent>
                      {JOB_FUNCTIONS.map(f => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="text-xs font-semibold mb-1 block">Base Salary (USD) *</label>
                  <div className="relative">
                    <DollarSign className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-black/40" />
                    <Input required type="number" min="0" placeholder="65000" className="pl-9" value={formData.salary} onChange={e => setFormData({...formData, salary: e.target.value})} />
                  </div>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="text-xs font-semibold mb-1 block">Years of Experience *</label>
                  <Input required type="number" min="0" placeholder="e.g. 4" value={formData.years_of_experience} onChange={e => setFormData({...formData, years_of_experience: e.target.value})} />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="text-xs font-semibold mb-1 block">Location Type</label>
                  <Select value={formData.location_type} onValueChange={v => setFormData({...formData, location_type: v})}>
                    <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="remote">Remote</SelectItem>
                      <SelectItem value="in_person">In Person</SelectItem>
                      <SelectItem value="hybrid">Hybrid</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="text-xs font-semibold mb-1 block">Location (State/City)</label>
                  <Input placeholder="e.g. Washington, DC" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="text-xs font-semibold mb-1 block">Organization Type</label>
                  <Input placeholder="e.g. Campaign, Vendor" value={formData.org_type} onChange={e => setFormData({...formData, org_type: e.target.value})} />
                </div>
              </div>
              <Button type="submit" className="w-full bg-[#144fd9] text-white mt-6" disabled={submitMutation.isPending}>
                {submitMutation.isPending ? "Submitting..." : "Submit Anonymously"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="bg-black/5 rounded-2xl p-4 flex flex-wrap items-center gap-4 mb-8">
        <div className="flex items-center gap-2 text-sm font-semibold text-black/60 mr-2">
          <Filter className="w-4 h-4" /> Filters
        </div>
        <Select value={filterFunction} onValueChange={setFilterFunction}>
          <SelectTrigger className="w-48 bg-white"><SelectValue placeholder="Job Function" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Functions</SelectItem>
            {JOB_FUNCTIONS.map(f => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterExp} onValueChange={setFilterExp}>
          <SelectTrigger className="w-48 bg-white"><SelectValue placeholder="Experience" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Experience</SelectItem>
            <SelectItem value="0-2">0 - 2 years</SelectItem>
            <SelectItem value="3-5">3 - 5 years</SelectItem>
            <SelectItem value="6-10">6 - 10 years</SelectItem>
            <SelectItem value="11+">11+ years</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="h-64 bg-black/5 rounded-2xl animate-pulse flex items-center justify-center">
          <span className="text-black/40">Loading data...</span>
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="text-center py-20 bg-white border border-black/10 rounded-2xl">
          <Info className="w-10 h-10 text-black/20 mx-auto mb-4" />
          {reports.length === 0 ? (
            <>
              <h3 className="text-lg font-semibold text-black/80">Be the first to share your salary.</h3>
              <p className="text-black/50 mt-2">Community-sourced compensation data empowers everyone to negotiate with confidence. Your submission is 100% anonymous.</p>
            </>
          ) : (
            <>
              <h3 className="text-lg font-semibold text-black/80">No data found for these filters.</h3>
              <p className="text-black/50 mt-2">Try adjusting your filters or contribute your own data to help out!</p>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-8">
          {/* Key Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white border border-black/10 rounded-2xl p-6 flex flex-col justify-center shadow-sm">
              <p className="text-sm font-semibold text-black/50 uppercase tracking-wider mb-1">Median Salary</p>
              <p className="text-3xl font-black text-black">${stats.median.toLocaleString()}</p>
            </div>
            <div className="bg-white border border-black/10 rounded-2xl p-6 flex flex-col justify-center shadow-sm">
              <p className="text-sm font-semibold text-black/50 uppercase tracking-wider mb-1">Average Salary</p>
              <p className="text-3xl font-black text-[#144fd9]">${stats.avg.toLocaleString()}</p>
            </div>
            <div className="bg-white border border-black/10 rounded-2xl p-6 flex flex-col justify-center shadow-sm">
              <p className="text-sm font-semibold text-black/50 uppercase tracking-wider mb-1">Salary Range</p>
              <p className="text-xl font-bold text-black">${(stats.min/1000).toFixed(0)}k - ${(stats.max/1000).toFixed(0)}k</p>
            </div>
            <div className="bg-white border border-black/10 rounded-2xl p-6 flex flex-col justify-center shadow-sm">
              <p className="text-sm font-semibold text-black/50 uppercase tracking-wider mb-1">Data Points</p>
              <p className="text-3xl font-black text-black">{stats.count}</p>
            </div>
          </div>

          {/* Chart */}
          <div className="bg-white border border-black/10 rounded-2xl p-6 md:p-8 shadow-sm">
            <h3 className="text-lg font-bold mb-6">Salary Distribution</h3>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <XAxis dataKey="range" tick={{ fontSize: 12, fill: '#666' }} axisLine={false} tickLine={false} dy={10} />
                  <YAxis tick={{ fontSize: 12, fill: '#666' }} axisLine={false} tickLine={false} />
                  <Tooltip 
                    cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    formatter={(value) => [`${value} reported`, 'Count']}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.value <= stats.median && entry.value + 10000 > stats.median ? '#144fd9' : '#12ccf7'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-center text-xs text-black/40 mt-4">
              * The dark blue bar represents the median salary range.
            </p>
          </div>

          {/* Recent Submissions */}
          <div className="bg-white border border-black/10 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-6 border-b border-black/5">
              <h3 className="text-lg font-bold">Recent Submissions (Sample)</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-black/5 text-black/50 uppercase tracking-wider text-[10px] font-bold">
                  <tr>
                    <th className="px-6 py-3">Job Title</th>
                    <th className="px-6 py-3">Function</th>
                    <th className="px-6 py-3 text-right">Base Salary</th>
                    <th className="px-6 py-3">Experience</th>
                    <th className="px-6 py-3">Location</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5">
                  {filteredReports.slice(0, 15).map((r) => (
                    <tr key={r.id} className="hover:bg-black/[0.02]">
                      <td className="px-6 py-4 font-medium">{r.job_title}</td>
                      <td className="px-6 py-4 text-black/60">
                        {JOB_FUNCTIONS.find(f => f.value === r.job_function)?.label || r.job_function}
                      </td>
                      <td className="px-6 py-4 font-bold text-right text-[#144fd9]">${r.salary.toLocaleString()}</td>
                      <td className="px-6 py-4 text-black/60">{r.years_of_experience} yrs</td>
                      <td className="px-6 py-4 text-black/60 capitalize">
                        {r.location || "N/A"} {r.location_type && `(${r.location_type.replace('_', ' ')})`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}