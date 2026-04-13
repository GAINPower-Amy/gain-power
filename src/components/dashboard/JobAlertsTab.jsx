import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Bell, Trash2, PauseCircle, PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function JobAlertsTab({ user }) {
  const queryClient = useQueryClient();

  const { data: alerts = [], isLoading } = useQuery({
    queryKey: ["job-alerts", user?.email],
    queryFn: () => base44.entities.JobAlertSubscription.filter({ user_email: user.email }),
    enabled: !!user,
  });

  const toggleStatus = async (alert) => {
    const newStatus = alert.status === "active" ? "paused" : "active";
    try {
      await base44.entities.JobAlertSubscription.update(alert.id, { status: newStatus });
      queryClient.invalidateQueries(["job-alerts", user.email]);
      toast.success(`Alert ${newStatus === "active" ? "resumed" : "paused"}`);
    } catch (e) {
      toast.error("Failed to update alert");
    }
  };

  const deleteAlert = async (id) => {
    if (!window.confirm("Are you sure you want to delete this job alert?")) return;
    try {
      await base44.entities.JobAlertSubscription.delete(id);
      queryClient.invalidateQueries(["job-alerts", user.email]);
      toast.success("Alert deleted");
    } catch (e) {
      toast.error("Failed to delete alert");
    }
  };

  if (isLoading) return <div className="text-center py-10">Loading alerts...</div>;

  if (alerts.length === 0) {
    return (
      <div className="text-center py-16 text-black/30">
        <Bell className="w-10 h-10 mx-auto mb-3 opacity-20" />
        <p>You don't have any job alerts set up.</p>
        <p className="text-sm mt-2">Go to the Jobs page to create an alert based on your search criteria.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {alerts.map(alert => (
        <div key={alert.id} className={`border border-black/10 rounded-2xl p-5 bg-white transition-opacity ${alert.status === 'paused' ? 'opacity-60' : ''}`}>
          <div className="flex justify-between items-start gap-4">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-black/5 px-2 py-1 rounded-md">
                  {alert.frequency} Alert
                </span>
                {alert.status === 'paused' && (
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-700 px-2 py-1 rounded-md">
                    Paused
                  </span>
                )}
              </div>
              
              <ul className="text-sm space-y-1 mb-1 text-black/70">
                {alert.keyword && <li>• Keyword: <strong className="text-black">{alert.keyword}</strong></li>}
                {alert.location_type && <li>• Location: <strong className="text-black">{alert.location_type}</strong></li>}
                {alert.employment_type && <li>• Type: <strong className="text-black">{alert.employment_type.replace('_', ' ')}</strong></li>}
                {alert.job_function && <li>• Function: <strong className="text-black">{alert.job_function}</strong></li>}
                {alert.organization_type && <li>• Org Type: <strong className="text-black">{alert.organization_type}</strong></li>}
                {alert.salary_filter && <li>• Salary: <strong className="text-black">{alert.salary_filter.replace(/_/g, ' ')}</strong></li>}
                {!alert.keyword && !alert.location_type && !alert.employment_type && !alert.job_function && !alert.organization_type && !alert.salary_filter && (
                  <li>• All Jobs</li>
                )}
              </ul>
            </div>

            <div className="flex flex-col gap-2 shrink-0">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => toggleStatus(alert)}
                className="gap-2 w-full justify-start"
              >
                {alert.status === "active" ? (
                  <><PauseCircle className="w-4 h-4" /> Pause</>
                ) : (
                  <><PlayCircle className="w-4 h-4" /> Resume</>
                )}
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => deleteAlert(alert.id)}
                className="gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 w-full justify-start"
              >
                <Trash2 className="w-4 h-4" /> Delete
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}