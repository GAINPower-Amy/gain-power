import { SECTOR_LABELS, ORG_TYPE_LABELS, getOrganizationSector, needsTaxonomyReview } from "@/lib/organizationTaxonomy";
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { safeUrl } from "@/lib/safeUrl";
import { useAdminTier, isSuperAdmin } from "@/lib/adminTier";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { Building2, Search, Download, AlertCircle, Trash2, Shield, ShieldCheck, Edit, X, Save, Check, Clock, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function AdminOrgs() {
  const [user, setUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState(() => new URLSearchParams(window.location.search).get("q") || "");
  const [statusFilter, setStatusFilter] = useState("all");
  const [crmStatusFilter, setCrmStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("-created_date");
  const [searchParams] = useSearchParams();
  const [quickTab, setQuickTab] = useState(() => searchParams.get("view") === "taxonomy" ? "taxonomy" : "all");

  useEffect(() => {
    if (searchParams.get("view") === "taxonomy") {
      setQuickTab("taxonomy");
      setStatusFilter("all");
      setCrmStatusFilter("all");
      setSearchQuery("");
    }
  }, [searchParams]);
  
  const [selectedOrg, setSelectedOrg] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});

  const { data: tierData } = useAdminTier();

  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(u => {
      if (u?.role === 'admin') setUser(u);
    });
  }, []);

  const { data: orgs = [], isLoading } = useQuery({
    queryKey: ["admin-orgs-crm"],
    queryFn: () => base44.entities.Organization.list("-created_date", 1000),
    enabled: !!user,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Organization.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(["admin-orgs-crm"]);
      toast.success("Organization updated");
    },
    onError: () => toast.error("Update failed")
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Organization.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(["admin-orgs-crm"]);
      toast.success("Organization deleted");
    },
    onError: () => toast.error("Delete failed")
  });

  const handleCRMUpdate = (id, field, value) => {
    updateMutation.mutate({ id, data: { [field]: value } });
  };

  const handleEdit = (org) => {
    setSelectedOrg(org);
    setEditForm({
      status: org.status || "draft",
      crm_status: org.crm_status || "prospect",
      crm_account_owner: org.crm_account_owner || "",
      engagement_score: org.engagement_score || 0,
      lifetime_value: org.lifetime_value || 0,
    });
    setIsEditing(true);
  };

  const handleSave = () => {
    updateMutation.mutate({ id: selectedOrg.id, data: editForm });
    setIsEditing(false);
    setSelectedOrg(null);
  };

  const toggleVerification = (org) => {
    const isVerified = org.verification_status === 'verified';
    updateMutation.mutate({
      id: org.id,
      data: {
        verification_status: isVerified ? 'unverified' : 'verified',
        verified_at: isVerified ? null : new Date().toISOString(),
        is_verified: !isVerified
      }
    });
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this organization?")) {
      deleteMutation.mutate(id);
    }
  };

  const exportCSV = () => {
    if (!filteredOrgs.length) return;
    // Neutralize spreadsheet formula injection for org-controlled fields.
    const safeCell = (val) => {
      let s = String(val ?? '');
      if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
      return `"${s.replace(/"/g, '""')}"`;
    };
    const headers = ["org_name", "sector", "org_type", "status", "crm_status", "engagement_score", "lifetime_value", "total_spend", "crm_account_owner"];
    const csv = [
      headers.join(","),
      ...filteredOrgs.map(o => headers.map(h => safeCell(o[h])).join(","))
    ].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `org-crm-export-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const pendingCount = orgs.filter(o => o.status === 'pending_approval').length;

  const filteredOrgs = orgs.filter(o => {
    if (quickTab === "taxonomy" && !needsTaxonomyReview(o)) return false;
    if (quickTab === "pending" && o.status !== "pending_approval") return false;
    if (statusFilter !== "all" && o.status !== statusFilter) return false;
    if (crmStatusFilter !== "all" && o.crm_status !== crmStatusFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return o.org_name?.toLowerCase().includes(q) || o.crm_account_owner?.toLowerCase().includes(q);
    }
    return true;
  }).sort((a, b) => {
    if (sortOrder === "-created_date") return new Date(b.created_date) - new Date(a.created_date);
    if (sortOrder === "-engagement_score") return (b.engagement_score || 0) - (a.engagement_score || 0);
    if (sortOrder === "-lifetime_value") return (b.lifetime_value || 0) - (a.lifetime_value || 0);
    return 0;
  });

  if (!user) return <div className="p-10 text-center">Loading Admin CRM...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center gap-3 mb-8">
        <Building2 className="w-6 h-6 text-[#144fd9]" />
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Organization CRM</h1>
          <p className="text-black/50 text-sm">Manage organizations, track engagement, and monitor lifetime value.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-black/8 rounded-xl p-5">
          <p className="text-xs font-semibold text-black/40 uppercase tracking-wider mb-1">Total Orgs</p>
          <p className="text-2xl font-bold">{orgs.length}</p>
        </div>
        <div className="bg-white border border-black/8 rounded-xl p-5">
          <p className="text-xs font-semibold text-black/40 uppercase tracking-wider mb-1">Active Accounts</p>
          <p className="text-2xl font-bold text-green-600">{orgs.filter(o => o.crm_status === 'active').length}</p>
        </div>
        <div className="bg-white border border-black/8 rounded-xl p-5">
          <p className="text-xs font-semibold text-black/40 uppercase tracking-wider mb-1">At Risk</p>
          <p className="text-2xl font-bold text-orange-500">{orgs.filter(o => o.crm_status === 'at_risk').length}</p>
        </div>
        <div className="bg-white border border-black/8 rounded-xl p-5">
          <p className="text-xs font-semibold text-black/40 uppercase tracking-wider mb-1">Avg Engagement</p>
          <p className="text-2xl font-bold text-blue-600">
            {Math.round(orgs.reduce((sum, o) => sum + (o.engagement_score || 0), 0) / (orgs.length || 1))}
          </p>
        </div>
      </div>

      <div className="mb-4">
        <button onClick={() => { setQuickTab("taxonomy"); setStatusFilter("all"); setCrmStatusFilter("all"); }}
          className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-900">
          Needs Classification ({orgs.filter(needsTaxonomyReview).length})
        </button>
      </div>
      {/* Quick-filter tabs */}
      <div className="flex gap-2 mb-6 border-b border-black/10">
        <button
          onClick={() => { setQuickTab("all"); setStatusFilter("all"); }}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 -mb-px transition-colors ${
            quickTab === "all" ? "border-[#144fd9] text-[#144fd9]" : "border-transparent text-black/50 hover:text-black"
          }`}
        >
          All Organizations
        </button>
        <button
          onClick={() => { setQuickTab("pending"); setStatusFilter("pending_approval"); }}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 -mb-px transition-colors flex items-center gap-2 ${
            quickTab === "pending" ? "border-[#144fd9] text-[#144fd9]" : "border-transparent text-black/50 hover:text-black"
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          Pending Approvals
          {pendingCount > 0 && (
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
              quickTab === "pending" ? "bg-[#144fd9] text-white" : "bg-black/10 text-black/60"
            }`}>{pendingCount}</span>
          )}
        </button>
      </div>

      <div className="bg-white border border-black/8 rounded-xl p-5 mb-8">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
            <Input 
              placeholder="Search organizations or account owners..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="border border-input rounded-md px-3 text-sm">
              <option value="all">All Public Statuses</option>
              <option value="draft">Draft</option>
              <option value="pending_approval">Pending Approval</option>
              <option value="approved">Approved</option>
              <option value="denied">Denied</option>
              <option value="suspended">Suspended</option>
              <option value="archived">Archived</option>
            </select>
            <select value={crmStatusFilter} onChange={e => setCrmStatusFilter(e.target.value)} className="border border-input rounded-md px-3 text-sm">
              <option value="all">All CRM Statuses</option>
              <option value="prospect">Prospect</option>
              <option value="active">Active</option>
              <option value="at_risk">At Risk</option>
              <option value="churned">Churned</option>
            </select>
            <select value={sortOrder} onChange={e => setSortOrder(e.target.value)} className="border border-input rounded-md px-3 text-sm">
              <option value="-created_date">Newest First</option>
              <option value="-engagement_score">Highest Engagement</option>
              <option value="-lifetime_value">Highest LTV</option>
            </select>
            {isSuperAdmin(tierData) && (
              <Button variant="outline" onClick={exportCSV} className="gap-2">
                <Download className="w-4 h-4" /> Export
              </Button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-black/5 text-xs uppercase font-semibold text-black/50">
              <tr>
                <th className="px-4 py-3 rounded-tl-lg">Organization</th>
                <th className="px-4 py-3">Public Status</th>
                <th className="px-4 py-3">CRM Status</th>
                <th className="px-4 py-3">Account Owner</th>
                <th className="px-4 py-3">Verification</th>
                <th className="px-4 py-3">Engagement</th>
                <th className="px-4 py-3">LTV ($)</th>
                <th className="px-4 py-3 rounded-tr-lg">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {filteredOrgs.map(org => (
                <tr key={org.id} className="hover:bg-black/[0.02] transition-colors">
                  <td className="px-4 py-3">
                    <Link to={`/org/${org.slug || org.id}`} className="font-semibold text-[#144fd9] hover:underline">
                      {org.org_name}
                    </Link>
                    <div className="text-[10px] text-black/40 mt-0.5">{ORG_TYPE_LABELS[org.org_type] || org.org_type}
                      <span className="block">{SECTOR_LABELS[getOrganizationSector(org)] || "Sector needs review"}</span>
                      {needsTaxonomyReview(org) && <Link className="text-[#144fd9] underline" to={`/OrgEdit?id=${org.id}`}>Review classification</Link>}</div>
                  </td>
                  <td className="px-4 py-3">
                    <select 
                      value={org.status || 'draft'} 
                      onChange={(e) => handleCRMUpdate(org.id, 'status', e.target.value)}
                      className={`text-xs border rounded px-2 py-1 ${
                        org.status === 'approved' ? 'bg-green-50 border-green-200 text-green-700' :
                        org.status === 'pending_approval' ? 'bg-yellow-50 border-yellow-200 text-yellow-700' :
                        'bg-gray-50 border-gray-200 text-gray-700'
                      }`}
                    >
                      <option value="draft">Draft</option>
                      <option value="pending_approval">Pending Approval</option>
                      <option value="approved">Approved</option>
                      <option value="denied">Denied</option>
                      <option value="suspended">Suspended</option>
                      <option value="archived">Archived</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <select 
                      value={org.crm_status || 'prospect'} 
                      onChange={(e) => handleCRMUpdate(org.id, 'crm_status', e.target.value)}
                      className={`text-xs border rounded px-2 py-1 ${
                        org.crm_status === 'active' ? 'bg-green-50 border-green-200 text-green-700' :
                        org.crm_status === 'at_risk' ? 'bg-orange-50 border-orange-200 text-orange-700' :
                        org.crm_status === 'churned' ? 'bg-red-50 border-red-200 text-red-700' :
                        'bg-gray-50 border-gray-200 text-gray-700'
                      }`}
                    >
                      <option value="prospect">Prospect</option>
                      <option value="active">Active</option>
                      <option value="at_risk">At Risk</option>
                      <option value="churned">Churned</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <Input 
                      className="h-8 text-xs w-32" 
                      defaultValue={org.crm_account_owner || ''} 
                      onBlur={(e) => {
                        if (e.target.value !== org.crm_account_owner) {
                          handleCRMUpdate(org.id, 'crm_account_owner', e.target.value);
                        }
                      }}
                      placeholder="Unassigned"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className={`h-8 px-2 text-xs font-medium border ${org.verification_status === 'verified' ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100' : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100'}`}
                      onClick={() => toggleVerification(org)}
                    >
                      {org.verification_status === 'verified' ? <ShieldCheck className="w-3 h-3 mr-1" /> : <Shield className="w-3 h-3 mr-1" />}
                      {org.verification_status === 'verified' ? 'Verified' : 'Unverified'}
                    </Button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 bg-black/5 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-500" 
                          style={{ width: `${Math.min(100, (org.engagement_score || 0))}%` }} 
                        />
                      </div>
                      <span className="text-xs font-bold">{org.engagement_score || 0}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Input 
                      type="number"
                      className="h-8 text-xs w-24" 
                      defaultValue={org.lifetime_value || 0} 
                      onBlur={(e) => {
                        const val = parseInt(e.target.value) || 0;
                        if (val !== org.lifetime_value) handleCRMUpdate(org.id, 'lifetime_value', val);
                      }}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      {org.status === 'pending_approval' && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => handleCRMUpdate(org.id, 'status', 'approved')}
                            disabled={updateMutation.isPending}
                            className="h-8 bg-emerald-600 hover:bg-emerald-700 text-white text-xs"
                          >
                            <Check className="w-3.5 h-3.5 mr-1" /> Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleCRMUpdate(org.id, 'status', 'denied')}
                            disabled={updateMutation.isPending}
                            className="h-8 text-red-600 border-red-200 hover:bg-red-50 text-xs"
                          >
                            <X className="w-3.5 h-3.5 mr-1" /> Deny
                          </Button>
                        </>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(org)}>
                        <Edit className="w-4 h-4"/> CRM
                      </Button>
                      <Link to={`/org/${org.slug || org.id}`}>
                        <Button variant="ghost" size="sm" className="text-xs">Page</Button>
                      </Link>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => handleDelete(org.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredOrgs.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-4 py-10 text-center text-black/40">No organizations found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Individual CRM View Modal */}
      {isEditing && selectedOrg && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setIsEditing(false)}>
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b flex justify-between items-center bg-black/5">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-3">
                  {selectedOrg.logo ? (
                    <img src={selectedOrg.logo} className="w-8 h-8 rounded-lg object-cover" />
                  ) : <Building2 className="w-6 h-6"/>}
                  {selectedOrg.org_name} — CRM View
                </h2>
                <div className="text-sm text-black/60 mt-1">{selectedOrg.contact_email || 'No email provided'}</div>
              </div>
              <button onClick={() => setIsEditing(false)} className="p-2 hover:bg-black/10 rounded-full">
                <X className="w-5 h-5"/>
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-black/50 mb-2">Public Status</label>
                  <select 
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                    value={editForm.status}
                    onChange={(e) => setEditForm({...editForm, status: e.target.value})}
                  >
                    <option value="draft">Draft</option>
                    <option value="pending_approval">Pending Approval</option>
                    <option value="approved">Approved</option>
                    <option value="denied">Denied</option>
                    <option value="suspended">Suspended</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-black/50 mb-2">CRM Status</label>
                  <select 
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                    value={editForm.crm_status}
                    onChange={(e) => setEditForm({...editForm, crm_status: e.target.value})}
                  >
                    <option value="prospect">Prospect</option>
                    <option value="active">Active</option>
                    <option value="at_risk">At Risk</option>
                    <option value="churned">Churned</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-black/50 mb-2">Account Owner</label>
                  <Input 
                    placeholder="Unassigned"
                    value={editForm.crm_account_owner}
                    onChange={(e) => setEditForm({...editForm, crm_account_owner: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-black/50 mb-2">Engagement Score (0-100)</label>
                  <Input 
                    type="number"
                    min="0" max="100"
                    value={editForm.engagement_score}
                    onChange={(e) => setEditForm({...editForm, engagement_score: Number(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-black/50 mb-2">Lifetime Value ($)</label>
                  <Input 
                    type="number"
                    value={editForm.lifetime_value}
                    onChange={(e) => setEditForm({...editForm, lifetime_value: Number(e.target.value)})}
                  />
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                <h4 className="font-bold text-blue-900 text-sm mb-3 flex items-center gap-2"><AlertCircle className="w-4 h-4"/> Organization Details (Read-only)</h4>
                <div className="grid grid-cols-2 gap-4 text-sm text-blue-800/80">
                  <div className="col-span-2 flex items-center justify-between gap-3 bg-white/60 rounded-lg px-3 py-2 border border-blue-100">
                    <div className="min-w-0">
                      <strong className="block text-blue-900/60 text-xs uppercase mb-0.5">Organization ID</strong>
                      <code className="text-xs text-blue-900 break-all">{selectedOrg.id}</code>
                    </div>
                    <button
                      type="button"
                      onClick={() => { navigator.clipboard?.writeText(selectedOrg.id); toast.success("Organization ID copied"); }}
                      className="shrink-0 p-1.5 rounded-md hover:bg-blue-100 text-blue-700"
                      title="Copy ID"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div><strong className="block text-blue-900/60 text-xs uppercase mb-1">Org Type</strong> {(selectedOrg.org_type || 'N/A').replace(/_/g, ' ')}</div>
                  <div><strong className="block text-blue-900/60 text-xs uppercase mb-1">Legal Structure</strong> {selectedOrg.legal_structure || 'N/A'}</div>
                  <div><strong className="block text-blue-900/60 text-xs uppercase mb-1">Location</strong> {selectedOrg.primary_location || 'N/A'}</div>
                  <div><strong className="block text-blue-900/60 text-xs uppercase mb-1">Team Size</strong> {selectedOrg.team_size || 'N/A'}</div>
                  <div><strong className="block text-blue-900/60 text-xs uppercase mb-1">Budget Scale</strong> {selectedOrg.budget_scale || 'N/A'}</div>
                  <div><strong className="block text-blue-900/60 text-xs uppercase mb-1">Website</strong> {safeUrl(selectedOrg.website) ? <a href={safeUrl(selectedOrg.website)} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">Link</a> : 'N/A'}</div>
                  <div className="col-span-2"><strong className="block text-blue-900/60 text-xs uppercase mb-1">Issue Focus</strong> {(selectedOrg.issue_focus || []).join(', ') || 'N/A'}</div>
                  <div className="col-span-2"><strong className="block text-blue-900/60 text-xs uppercase mb-1">About</strong> <p className="line-clamp-3">{selectedOrg.about || 'N/A'}</p></div>
                </div>
              </div>
            </div>

            <div className="p-4 border-t bg-black/5 flex justify-end gap-3 rounded-b-2xl">
              <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
              <Button onClick={handleSave} className="gap-2" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? "Saving..." : <><Save className="w-4 h-4"/> Save CRM Data</>}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}