import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Bell, X, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

export default function JobAlertModal({ isOpen, onClose, user, initialFilters }) {
  const queryClient = useQueryClient();
  const [frequency, setFrequency] = useState("weekly");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubscribe = async () => {
    if (!user) {
      base44.auth.redirectToLogin(window.location.href);
      return;
    }

    setSubmitting(true);
    try {
      await base44.entities.JobAlertSubscription.create({
        user_email: user.email,
        frequency,
        keyword: initialFilters.search || "",
        location_type: initialFilters.locationFilter !== "all" ? initialFilters.locationFilter : "",
        employment_type: initialFilters.employmentFilter !== "all" ? initialFilters.employmentFilter : "",
        job_function: initialFilters.jobFunctionFilter !== "all" ? initialFilters.jobFunctionFilter : "",
        organization_type: initialFilters.orgTypeFilter !== "all" ? initialFilters.orgTypeFilter : "",
        salary_filter: initialFilters.salaryFilter !== "all" ? initialFilters.salaryFilter : "",
        status: "active"
      });
      setSuccess(true);
      queryClient.invalidateQueries(["job-alerts", user.email]);
    } catch (e) {
      toast.error("Failed to create job alert.");
    }
    setSubmitting(false);
  };

  const hasFilters = initialFilters.search || 
    initialFilters.locationFilter !== "all" || 
    initialFilters.employmentFilter !== "all" || 
    initialFilters.jobFunctionFilter !== "all" || 
    initialFilters.orgTypeFilter !== "all" || 
    initialFilters.salaryFilter !== "all";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 text-black" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5 border-b pb-4">
          <h3 className="font-black text-lg flex items-center gap-2">
            <Bell className="w-5 h-5 text-[#144fd9]" /> 
            Create Job Alert
          </h3>
          <button onClick={onClose} className="p-1 hover:bg-black/5 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {success ? (
          <div className="text-center py-8">
            <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h4 className="text-xl font-bold mb-2">Alert Created!</h4>
            <p className="text-black/60 mb-6">We'll send you an email when new jobs match your criteria.</p>
            <Button onClick={onClose} className="w-full">Done</Button>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <p className="text-sm text-black/70 mb-4">
                Get notified when new jobs are posted that match your current search filters.
              </p>
              
              <div className="bg-black/5 rounded-lg p-4 mb-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-black/50 mb-2">Your Criteria</h4>
                {hasFilters ? (
                  <ul className="text-sm space-y-1">
                    {initialFilters.search && <li>• Keyword: <strong>{initialFilters.search}</strong></li>}
                    {initialFilters.locationFilter !== "all" && <li>• Location: <strong>{initialFilters.locationFilter}</strong></li>}
                    {initialFilters.employmentFilter !== "all" && <li>• Type: <strong>{initialFilters.employmentFilter.replace('_', ' ')}</strong></li>}
                    {initialFilters.jobFunctionFilter !== "all" && <li>• Function: <strong>{initialFilters.jobFunctionFilter}</strong></li>}
                    {initialFilters.orgTypeFilter !== "all" && <li>• Org Type: <strong>{initialFilters.orgTypeFilter}</strong></li>}
                    {initialFilters.salaryFilter !== "all" && <li>• Salary: <strong>{initialFilters.salaryFilter.replace(/_/g, ' ')}</strong></li>}
                  </ul>
                ) : (
                  <p className="text-sm"><strong>All Jobs</strong> (No filters applied)</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold mb-2">How often do you want to be notified?</label>
              <div className="space-y-2">
                <label className="flex items-center gap-3 p-3 border rounded-xl cursor-pointer hover:bg-black/5 transition-colors">
                  <input 
                    type="radio" 
                    name="frequency" 
                    value="instant" 
                    checked={frequency === "instant"} 
                    onChange={() => setFrequency("instant")} 
                    className="w-4 h-4 text-[#144fd9]" 
                  />
                  <div>
                    <div className="font-bold text-sm">Instantly</div>
                    <div className="text-xs text-black/50">Every time a matching job is posted</div>
                  </div>
                </label>
                <label className="flex items-center gap-3 p-3 border rounded-xl cursor-pointer hover:bg-black/5 transition-colors">
                  <input 
                    type="radio" 
                    name="frequency" 
                    value="daily" 
                    checked={frequency === "daily"} 
                    onChange={() => setFrequency("daily")} 
                    className="w-4 h-4 text-[#144fd9]" 
                  />
                  <div>
                    <div className="font-bold text-sm">Daily Digest</div>
                    <div className="text-xs text-black/50">Once a day summary of matching jobs</div>
                  </div>
                </label>
                <label className="flex items-center gap-3 p-3 border rounded-xl cursor-pointer hover:bg-black/5 transition-colors">
                  <input 
                    type="radio" 
                    name="frequency" 
                    value="weekly" 
                    checked={frequency === "weekly"} 
                    onChange={() => setFrequency("weekly")} 
                    className="w-4 h-4 text-[#144fd9]" 
                  />
                  <div>
                    <div className="font-bold text-sm">Weekly Digest</div>
                    <div className="text-xs text-black/50">Once a week summary of matching jobs</div>
                  </div>
                </label>
              </div>
            </div>

            <Button 
              onClick={handleSubscribe} 
              disabled={submitting} 
              className="w-full bg-[#144fd9] hover:bg-[#144fd9]/90 text-white gap-2"
            >
              <Bell className="w-4 h-4" /> 
              {submitting ? "Creating Alert..." : "Create Job Alert"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}