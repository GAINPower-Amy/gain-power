import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus, FolderOpen, Briefcase, Calendar, ArrowRight } from "lucide-react";
import { createPageUrl } from "@/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import Walkthrough from '@/components/shared/Walkthrough';

export default function ProcurementProjects() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [isNewProjectOpen, setIsNewProjectOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectDesc, setNewProjectDesc] = useState("");
  const [selectedOrgId, setSelectedOrgId] = useState("");

  useEffect(() => {
    base44.auth.isAuthenticated().then(async (auth) => {
      if (!auth) {
        base44.auth.redirectToLogin();
      } else {
        const me = await base44.auth.me();
        setUser(me);
      }
    });
  }, []);

  const { data: myOrgs = [] } = useQuery({
    queryKey: ["my-orgs", user?.email],
    queryFn: async () => {
      const memberships = await base44.entities.OrgMembership.filter({ user_email: user.email });
      if (memberships.length === 0) return [];
      const orgIds = memberships.map(m => m.org_id);
      const orgs = await Promise.all(orgIds.map(id => base44.entities.Organization.get(id)));
      return orgs.filter(Boolean);
    },
    enabled: !!user,
  });

  const { data: projects = [], isLoading } = useQuery({
    queryKey: ["procurement-projects", myOrgs.map(o => o.id)],
    queryFn: async () => {
      if (myOrgs.length === 0) return [];
      const allProjects = [];
      for (const org of myOrgs) {
        const orgProjects = await base44.entities.ProcurementProject.filter({ org_id: org.id });
        allProjects.push(...orgProjects);
      }
      return allProjects;
    },
    enabled: myOrgs.length > 0,
  });

  const { data: projectVendors = {} } = useQuery({
    queryKey: ["procurement-vendors-counts", projects.map(p => p.id)],
    queryFn: async () => {
      if (projects.length === 0) return {};
      const counts = {};
      for (const p of projects) {
        const vendors = await base44.entities.ProcurementVendor.filter({ project_id: p.id });
        counts[p.id] = vendors.length;
      }
      return counts;
    },
    enabled: projects.length > 0,
  });

  useEffect(() => {
    if (myOrgs.length > 0 && !selectedOrgId) {
      setSelectedOrgId(myOrgs[0].id);
    }
  }, [myOrgs]);

  const createProjectMutation = useMutation({
    mutationFn: (data) => base44.entities.ProcurementProject.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["procurement-projects"] });
      setIsNewProjectOpen(false);
      setNewProjectName("");
      setNewProjectDesc("");
      toast.success("Project created successfully!");
    },
    onError: () => {
      toast.error("Failed to create project.");
    }
  });

  const handleCreate = () => {
    if (!newProjectName || !selectedOrgId) return;
    createProjectMutation.mutate({
      org_id: selectedOrgId,
      name: newProjectName,
      description: newProjectDesc,
      status: "active"
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Procurement Workspace</h1>
            <p className="text-slate-500 mt-2">Manage RFPs, track vendor evaluations, and coordinate hiring for your campaigns.</p>
          </div>
          <Button 
            id="new-project-btn"
            onClick={() => setIsNewProjectOpen(true)}
            className="bg-[#144fd9] text-white hover:bg-[#144fd9]/90 rounded-full"
            disabled={myOrgs.length === 0}
          >
            <Plus className="w-4 h-4 mr-2" />
            New Project
          </Button>
        </div>

        {myOrgs.length === 0 && !isLoading && (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center">
            <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">No Organizations Found</h3>
            <p className="text-slate-500 mb-6">You need to be part of an organization to create procurement projects.</p>
            <Link to={createPageUrl("Apply")}>
              <Button>Create an Organization</Button>
            </Link>
          </div>
        )}

        <div id="project-list-section">
        {myOrgs.length > 0 && projects.length === 0 && !isLoading && (
          <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center">
            <FolderOpen className="w-16 h-16 text-slate-200 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-900 mb-2">No Projects Yet</h3>
            <p className="text-slate-500 mb-6 max-w-md mx-auto">Create a shared workspace to start shortlisting consultants, tracking RFPs, and adding private notes.</p>
            <Button onClick={() => setIsNewProjectOpen(true)} className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full">
              <Plus className="w-4 h-4 mr-2" /> Start First Project
            </Button>
          </div>
        )}

        {projects.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => {
              const org = myOrgs.find(o => o.id === project.org_id);
              const vendorCount = projectVendors[project.id] || 0;
              
              return (
                <Link key={project.id} to={`/ProcurementProjectDetail?id=${project.id}`} className="block group">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 hover:border-[#144fd9] hover:shadow-lg transition-all h-full flex flex-col">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-2 text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
                        {org?.org_name || "Unknown Org"}
                      </div>
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ${
                        project.status === 'active' ? 'bg-green-100 text-green-700' : 
                        project.status === 'completed' ? 'bg-blue-100 text-blue-700' : 
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {project.status}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-[#144fd9] transition-colors line-clamp-1">{project.name}</h3>
                    <p className="text-sm text-slate-500 line-clamp-2 mb-6 flex-grow">{project.description || "No description provided."}</p>
                    <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-auto">
                      <div className="flex items-center gap-2 text-sm text-slate-600 font-medium">
                        <Briefcase className="w-4 h-4 text-slate-400" />
                        {vendorCount} Vendor{vendorCount !== 1 ? 's' : ''} Shortlisted
                      </div>
                      <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-[#144fd9]/10 group-hover:text-[#144fd9] transition-colors">
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
        </div>

      <Walkthrough 
        tourId="procurement_projects_setup"
        steps={[
          {
            target: '#new-project-btn',
            title: 'Start a New Project',
            content: 'Click here to create a workspace for your next vendor search or RFP process.'
          },
          {
            target: '#project-list-section',
            title: 'Manage Your Projects',
            content: 'Your active and completed procurement projects will appear here. Click into any project to manage shortlisted vendors and notes.'
          }
        ]}
      />

      </div>

      <Dialog open={isNewProjectOpen} onOpenChange={setIsNewProjectOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Procurement Project</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold">For Organization</label>
              <Select value={selectedOrgId} onValueChange={setSelectedOrgId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Organization" />
                </SelectTrigger>
                <SelectContent>
                  {myOrgs.map((org) => (
                    <SelectItem key={org.id} value={org.id}>{org.org_name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold">Project Name</label>
              <Input 
                placeholder="e.g. 2026 Digital Media Buy" 
                value={newProjectName} 
                onChange={(e) => setNewProjectName(e.target.value)} 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold">Description</label>
              <Textarea 
                placeholder="Details about what services you're procuring..." 
                value={newProjectDesc} 
                onChange={(e) => setNewProjectDesc(e.target.value)}
                className="h-24"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsNewProjectOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={!newProjectName || !selectedOrgId}>Create Project</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}