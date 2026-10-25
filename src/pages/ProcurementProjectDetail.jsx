import React, { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Scale, Edit3, MessageSquare, Trash2, CheckCircle2, Building2 } from "lucide-react";
import { createPageUrl } from "@/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

const STATUS_OPTIONS = [
  { value: "shortlisted", label: "Shortlisted", color: "bg-slate-100 text-slate-700" },
  { value: "rfp_sent", label: "RFP Sent", color: "bg-blue-100 text-blue-700" },
  { value: "rfp_received", label: "RFP Received", color: "bg-purple-100 text-purple-700" },
  { value: "interviewing", label: "Interviewing", color: "bg-amber-100 text-amber-700" },
  { value: "selected", label: "Selected", color: "bg-green-100 text-green-700" },
  { value: "rejected", label: "Rejected", color: "bg-red-100 text-red-700" }
];

export default function ProcurementProjectDetail() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { id: paramId } = useParams();
  const urlParams = new URLSearchParams(window.location.search);
  const queryId = urlParams.get("id");
  const projectId = paramId || queryId;

  const [notesDialogOpen, setNotesDialogOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);
  const [currentNotes, setCurrentNotes] = useState("");

  useEffect(() => {
    base44.auth.isAuthenticated().then((auth) => {
      if (!auth) base44.auth.redirectToLogin();
    });
  }, []);

  const { data: project, isLoading: isProjectLoading } = useQuery({
    queryKey: ["procurement-project", projectId],
    queryFn: () => base44.entities.ProcurementProject.get(projectId),
    enabled: !!projectId,
  });

  const { data: projectVendors = [], isLoading: isVendorsLoading } = useQuery({
    queryKey: ["procurement-vendors", projectId],
    queryFn: () => base44.entities.ProcurementVendor.filter({ project_id: projectId }),
    enabled: !!projectId,
  });

  const { data: vendorOrgs = [] } = useQuery({
    queryKey: ["vendor-orgs", projectVendors.map(v => v.vendor_org_id)],
    queryFn: async () => {
      if (projectVendors.length === 0) return [];
      return Promise.all(projectVendors.map(v => base44.entities.Organization.get(v.vendor_org_id)));
    },
    enabled: projectVendors.length > 0,
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => base44.entities.ProcurementVendor.update(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["procurement-vendors", projectId] });
      toast.success("Status updated");
    }
  });

  const updateNotesMutation = useMutation({
    mutationFn: ({ id, notes }) => base44.entities.ProcurementVendor.update(id, { notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["procurement-vendors", projectId] });
      setNotesDialogOpen(false);
      toast.success("Notes saved");
    }
  });

  const removeVendorMutation = useMutation({
    mutationFn: (id) => base44.entities.ProcurementVendor.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["procurement-vendors", projectId] });
      toast.success("Vendor removed from project");
    }
  });

  const handleStatusChange = (id, newStatus) => {
    updateStatusMutation.mutate({ id, status: newStatus });
  };

  const openNotesDialog = (vendor) => {
    setEditingVendor(vendor);
    setCurrentNotes(vendor.notes || "");
    setNotesDialogOpen(true);
  };

  const saveNotes = () => {
    if (editingVendor) {
      updateNotesMutation.mutate({ id: editingVendor.id, notes: currentNotes });
    }
  };

  const goToCompare = () => {
    const orgIds = projectVendors.map(v => v.vendor_org_id).join(",");
    navigate(createPageUrl("MarketplaceCompare") + `?mode=organization&ids=${orgIds}`);
  };

  if (isProjectLoading) return <div className="p-10 text-center">Loading...</div>;
  if (!project) return <div className="p-10 text-center">Project not found</div>;

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Link to="/ProcurementProjects" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-slate-900 mb-6">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Projects
        </Link>
        
        <div className="bg-white p-8 rounded-2xl border border-slate-200 mb-8 shadow-sm">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 mb-2">{project.name}</h1>
              <p className="text-slate-500 max-w-2xl">{project.description}</p>
            </div>
            <div className="flex items-center gap-3">
              <Button 
                onClick={goToCompare} 
                disabled={projectVendors.length === 0}
                className="bg-black text-white hover:bg-black/80 rounded-full"
              >
                <Scale className="w-4 h-4 mr-2" />
                Compare Side-by-Side
              </Button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-slate-900">Candidates in Evaluation ({projectVendors.length})</h2>
          <Link to="/democracydirectories/marketplace">
            <Button variant="outline" className="rounded-full bg-white">Add Candidates from Directory</Button>
          </Link>
        </div>

        {projectVendors.length === 0 && !isVendorsLoading ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-slate-200">
            <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No candidates added yet</h3>
            <p className="text-slate-500 mb-6">Go to the directory to find and add consultants to this hiring workspace.</p>
            <Link to="/democracydirectories/marketplace">
              <Button>Browse Directory</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {projectVendors.map((vendor) => {
              const org = vendorOrgs.find(o => o?.id === vendor.vendor_org_id);
              if (!org) return null;
              
              const statusObj = STATUS_OPTIONS.find(s => s.value === vendor.status) || STATUS_OPTIONS[0];

              return (
                <div key={vendor.id} className="bg-white p-6 rounded-2xl border border-slate-200 flex flex-col md:flex-row gap-6 shadow-sm">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-16 h-16 rounded-xl bg-slate-100 flex items-center justify-center shrink-0 border border-slate-200 overflow-hidden">
                      {org.logo ? <img src={org.logo} alt={org.org_name} className="w-full h-full object-cover" /> : <span className="font-bold text-xl text-slate-400">{org.org_name?.[0]}</span>}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 flex items-center gap-1.5">
                        <Link to={`/org/${org.slug || org.id}`} className="hover:text-[#144fd9] transition-colors">{org.org_name}</Link>
                        {org.is_verified && <CheckCircle2 className="w-4 h-4 text-[#12ccf7]" />}
                      </h3>
                      <p className="text-sm text-slate-500 mb-2">{org.org_type?.replace(/_/g, ' ')}</p>
                      
                      {vendor.notes ? (
                        <div className="bg-amber-50 p-3 rounded-xl border border-amber-100 text-sm text-amber-900 mt-2 relative pr-10">
                          <span className="font-semibold block mb-1">Private Notes:</span>
                          <p className="whitespace-pre-wrap">{vendor.notes}</p>
                          <button onClick={() => openNotesDialog(vendor)} className="absolute top-3 right-3 text-amber-600 hover:text-amber-800">
                            <Edit3 className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <button onClick={() => openNotesDialog(vendor)} className="text-sm text-[#144fd9] font-medium hover:underline flex items-center gap-1 mt-2">
                          <MessageSquare className="w-3.5 h-3.5" /> Add Private Notes
                        </button>
                      )}
                    </div>
                  </div>
                  
                  <div className="w-full md:w-64 shrink-0 flex flex-col justify-center border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6 space-y-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-500 block mb-1.5 uppercase tracking-wider">Evaluation Status</label>
                      <Select value={vendor.status} onValueChange={(val) => handleStatusChange(vendor.id, val)}>
                        <SelectTrigger className={`w-full font-medium ${statusObj.color}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUS_OPTIONS.map(opt => (
                            <SelectItem key={opt.value} value={opt.value}>
                              <span className="font-medium">{opt.label}</span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <button 
                      onClick={() => {
                        if(window.confirm("Are you sure you want to remove this candidate from the project?")) {
                          removeVendorMutation.mutate(vendor.id);
                        }
                      }}
                      className="text-xs font-medium text-red-500 hover:text-red-700 flex items-center justify-end w-full"
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" /> Remove candidate
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Dialog open={notesDialogOpen} onOpenChange={setNotesDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Private Evaluation Notes</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-slate-500 mb-3">These notes are only visible to you and your organization members.</p>
            <Textarea 
              className="h-32" 
              placeholder="Add interview feedback, pricing details, or pros/cons..." 
              value={currentNotes}
              onChange={(e) => setCurrentNotes(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNotesDialogOpen(false)}>Cancel</Button>
            <Button onClick={saveNotes} className="bg-black text-white">Save Notes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}