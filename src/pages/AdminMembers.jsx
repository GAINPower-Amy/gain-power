import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { safeUrl } from "@/lib/safeUrl";
import { useAdminTier, isSuperAdmin } from "@/lib/adminTier";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Users, Activity, DollarSign, TrendingUp, Search, Filter, Edit, Save, X, ShieldCheck, AlertCircle, Award, Ban, ShieldOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export default function AdminMembers() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState(() => new URLSearchParams(window.location.search).get("q") || "");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedMember, setSelectedMember] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});

  const { data: tierData } = useAdminTier();
  const isSuper = isSuperAdmin(tierData);

  const { data: members = [], isLoading } = useQuery({
    queryKey: ["admin-members"],
    queryFn: () => base44.entities.MemberProfile.list(),
  });

  const { data: badges = [] } = useQuery({
    queryKey: ["admin-badges"],
    queryFn: () => base44.entities.Badge.list(),
  });

  const { data: users = [] } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => base44.entities.User.list(),
  });

  const usersByEmail = users.reduce((acc, u) => {
    if (u.email) acc[u.email.toLowerCase()] = u;
    return acc;
  }, {});

  const banMutation = useMutation({
    mutationFn: async ({ userId, reason }) => {
      await base44.entities.User.update(userId, {
        is_banned: true,
        member_approved: false,
        ban_reason: reason,
        banned_at: new Date().toISOString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["admin-users"]);
      toast.success("User blocked");
      setBanModal(null);
    },
    onError: (e) => toast.error("Failed to block user: " + e.message),
  });

  const unbanMutation = useMutation({
    mutationFn: async (userId) => {
      await base44.entities.User.update(userId, {
        is_banned: false,
        ban_reason: "",
        banned_at: "",
      });
      await base44.functions.invoke("syncMemberApproval", { user_id: userId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["admin-users"]);
      toast.success("User unblocked");
    },
    onError: (e) => toast.error("Failed to unblock user: " + e.message),
  });

  const [banModal, setBanModal] = useState(null); // { member, user }

  const awardBadgeMutation = useMutation({
    mutationFn: async ({ user_email, badge_name, badge_icon, description, category }) => {
      await base44.entities.Badge.create({
        user_email,
        badge_name,
        badge_icon,
        description,
        category,
        earned_at: new Date().toISOString()
      });
      await base44.entities.Notification.create({
        user_email,
        type: "badge",
        title: "You earned a new badge!",
        message: `You earned the '${badge_name}' badge. ${description}`,
        link: `/member/${encodeURIComponent(user_email)}`,
        is_read: false,
        actor_name: "System",
        actor_avatar: badge_icon
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["admin-badges"]);
      toast.success("Badge awarded manually");
    }
  });

  const [showBadgeModal, setShowBadgeModal] = useState(false);
  const [badgeForm, setBadgeForm] = useState({ user_email: "", badge_name: "", badge_icon: "🏆", description: "", category: "community_contribution" });

  const updateMemberMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.MemberProfile.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(["admin-members"]);
      toast.success("Member profile updated");
      setIsEditing(false);
      setSelectedMember(null);
    },
  });

  // Analytics calcs
  const totalMembers = members.length;
  const activeMembers = members.filter(m => m.crm_status === "active" || !m.crm_status).length;
  const atRiskMembers = members.filter(m => m.crm_status === "at_risk").length;
  const totalLTV = members.reduce((sum, m) => sum + (m.lifetime_value || 0), 0);
  const avgEngagement = members.length > 0 ? Math.round(members.reduce((sum, m) => sum + (m.engagement_score || 0), 0) / members.length) : 0;

  const filteredMembers = members.filter(m => {
    if (statusFilter === "pending_approval") {
      if (m.status !== "pending_approval") return false;
    } else if (statusFilter !== "all") {
      if (m.crm_status !== statusFilter && (!m.crm_status && statusFilter !== 'active')) return false;
    }
    
    if (search && !m.full_name?.toLowerCase().includes(search.toLowerCase()) && !m.user_email?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleEdit = (member) => {
    setSelectedMember(member);
    setEditForm({
      crm_status: member.crm_status || "active",
      crm_account_owner: member.crm_account_owner || "",
      engagement_score: member.engagement_score || 0,
      lifetime_value: member.lifetime_value || 0,
      admin_notes: member.admin_notes || "",
      is_honorary_leadership: member.is_honorary_leadership || false,
      is_advisory_council: member.is_advisory_council || false,
    });
    setIsEditing(true);
  };

  const handleSave = () => {
    updateMemberMutation.mutate({ id: selectedMember.id, data: editForm });
  };

  const handleApprove = (member) => {
    updateMemberMutation.mutate({ id: member.id, data: { status: "approved" } });
  };

  const handleDeny = (member) => {
    updateMemberMutation.mutate({ id: member.id, data: { status: "denied" } });
  };

  if (isLoading) return <div className="p-10 flex justify-center items-center"><div className="w-8 h-8 border-4 border-black/20 border-t-black rounded-full animate-spin"></div></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3"><ShieldCheck className="w-8 h-8 text-blue-600"/> Member CRM &amp; Analytics</h1>
          <p className="text-black/60 mt-1">Manage engagement, track financials, update internal CRM fields, and award badges.</p>
        </div>
        <Button onClick={() => setShowBadgeModal(true)} className="bg-yellow-500 text-black hover:bg-yellow-600 font-bold gap-2">
          <Award className="w-4 h-4" /> Award Badge Manually
        </Button>
      </div>

      <div className="bg-white border rounded-xl p-6 shadow-sm mb-10 flex flex-col md:flex-row gap-8 items-center">
        <div>
          <div className="flex items-center gap-3 text-yellow-600 mb-2 font-bold"><Award className="w-5 h-5" /> Badges Overview</div>
          <div className="text-3xl font-black">{badges.length} <span className="text-sm font-normal text-black/50">Total Awarded</span></div>
        </div>
        <div className="flex-1 flex gap-2 flex-wrap">
          {Object.entries(
            badges.reduce((acc, b) => {
              acc[b.badge_name] = (acc[b.badge_name] || 0) + 1;
              return acc;
            }, {})
          ).map(([name, count]) => (
            <div key={name} className="px-3 py-1.5 bg-black/5 rounded-lg text-sm flex items-center gap-2">
              <span className="font-semibold">{name}</span>
              <span className="bg-white px-2 py-0.5 rounded-full text-xs font-bold">{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Analytics Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        <div className="bg-white border rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-3 text-black/60 mb-2"><Users className="w-5 h-5" /> Total Members</div>
          <div className="text-3xl font-black">{totalMembers}</div>
        </div>
        <div className="bg-white border rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-3 text-green-600 mb-2"><Activity className="w-5 h-5" /> Active vs Risk</div>
          <div className="text-3xl font-black">{activeMembers} <span className="text-lg text-black/40 font-normal">/ {atRiskMembers} risk</span></div>
        </div>
        <div className="bg-white border rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-3 text-purple-600 mb-2"><TrendingUp className="w-5 h-5" /> Avg Engagement</div>
          <div className="text-3xl font-black">{avgEngagement}/100</div>
        </div>
        <div className="bg-white border rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-3 text-blue-600 mb-2"><DollarSign className="w-5 h-5" /> Total LTV</div>
          <div className="text-3xl font-black">${totalLTV.toLocaleString()}</div>
        </div>
      </div>

      {/* Expanded Table */}
      <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b bg-black/5 flex flex-wrap items-center justify-between gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-black/40" />
            <Input 
              className="pl-9 bg-white" 
              placeholder="Search members by name or email..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-black/40" />
            <select 
              className="border rounded-md px-3 py-2 text-sm bg-white"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="pending_approval">Pending Approval</option>
              <option value="prospect">Prospect</option>
              <option value="active">Active</option>
              <option value="at_risk">At Risk</option>
              <option value="churned">Churned</option>
            </select>
          </div>
        </div>
        
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead>CRM Status</TableHead>
              <TableHead>Engagement</TableHead>
              <TableHead>LTV</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredMembers.map(member => (
              <TableRow key={member.id} className="hover:bg-black/5">
                <TableCell>
                  <div className="flex items-center gap-3">
                    {member.headshot ? (
                      <img src={member.headshot} className="w-10 h-10 rounded-full object-cover border" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-black/10 flex items-center justify-center font-bold text-black/40">
                        {member.full_name?.charAt(0)}
                      </div>
                    )}
                    <div>
                      <div className="font-bold text-sm">{member.full_name}</div>
                      <div className="text-xs text-black/50">{member.user_email}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col gap-1 items-start">
                    <Badge variant="outline" className={`
                      ${(member.crm_status || 'active') === 'active' ? 'bg-green-50 text-green-700 border-green-200' : ''}
                      ${member.crm_status === 'at_risk' ? 'bg-orange-50 text-orange-700 border-orange-200' : ''}
                      ${member.crm_status === 'churned' ? 'bg-red-50 text-red-700 border-red-200' : ''}
                      ${member.crm_status === 'prospect' ? 'bg-blue-50 text-blue-700 border-blue-200' : ''}
                    `}>
                      {(member.crm_status || "active").replace('_', ' ').toUpperCase()}
                    </Badge>
                    {member.status === 'pending_approval' && (
                      <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200 text-[10px]">
                        PENDING APPROVAL
                      </Badge>
                    )}
                    {member.status === 'denied' && (
                      <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 text-[10px]">
                        DENIED
                      </Badge>
                    )}
                    {member.is_beta && (
                      <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200 text-[10px]">
                        BETA TESTER
                      </Badge>
                    )}
                    {usersByEmail[member.user_email?.toLowerCase()]?.is_banned && (
                      <Badge variant="outline" className="bg-red-600 text-white border-red-700 text-[10px]">
                        BLOCKED
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-2 bg-black/10 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${member.engagement_score > 70 ? 'bg-green-500' : member.engagement_score > 30 ? 'bg-yellow-500' : 'bg-red-500'}`} 
                        style={{ width: `${member.engagement_score || 0}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold">{member.engagement_score || 0}</span>
                  </div>
                </TableCell>
                <TableCell className="font-medium">
                  ${(member.lifetime_value || 0).toLocaleString()}
                </TableCell>
                <TableCell>
                  <span className="text-xs capitalize px-2 py-1 bg-black/5 rounded-md">
                    {(member.membership_plan || 'free').replace('_', ' ')}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex flex-col items-end gap-1">
                    {member.status === 'pending_approval' && (
                      <div className="flex gap-1 mb-1">
                        <Button variant="outline" size="sm" className="bg-green-50 hover:bg-green-100 text-green-700 border-green-200" onClick={() => handleApprove(member)}>
                          Approve
                        </Button>
                        <Button variant="outline" size="sm" className="bg-red-50 hover:bg-red-100 text-red-700 border-red-200" onClick={() => handleDeny(member)}>
                          Deny
                        </Button>
                      </div>
                    )}
                    {isSuper && (usersByEmail[member.user_email?.toLowerCase()]?.is_banned ? (
                      <Button
                        variant="outline"
                        size="sm"
                        className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200 mb-1"
                        disabled={unbanMutation.isPending}
                        onClick={() => unbanMutation.mutate(usersByEmail[member.user_email.toLowerCase()].id)}
                      >
                        <ShieldOff className="w-4 h-4 mr-2"/> Unblock
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        className="bg-red-50 hover:bg-red-100 text-red-700 border-red-200 mb-1"
                        onClick={() => setBanModal({ member, user: usersByEmail[member.user_email?.toLowerCase()] })}
                      >
                        <Ban className="w-4 h-4 mr-2"/> Block
                      </Button>
                    ))}
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(member)}>
                      <Edit className="w-4 h-4 mr-2"/> CRM View
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {filteredMembers.length === 0 && (
          <div className="p-8 text-center text-black/40">No members found matching your search.</div>
        )}
      </div>

      {/* Individual CRM View Modal */}
      {isEditing && selectedMember && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setIsEditing(false)}>
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b flex justify-between items-center bg-black/5">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-3">
                  {selectedMember.headshot ? (
                    <img src={selectedMember.headshot} className="w-8 h-8 rounded-full object-cover" />
                  ) : <Users className="w-6 h-6"/>}
                  {selectedMember.full_name} — CRM View
                </h2>
                <div className="text-sm text-black/60 mt-1">{selectedMember.user_email}</div>
              </div>
              <button onClick={() => setIsEditing(false)} className="p-2 hover:bg-black/10 rounded-full">
                <X className="w-5 h-5"/>
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              <div className="grid grid-cols-2 gap-6">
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
                  <label className="block text-xs font-bold uppercase tracking-wider text-black/50 mb-2">Account Owner (Admin Email)</label>
                  <Input 
                    placeholder="admin@gainpower.org"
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

              <div className="flex flex-col sm:flex-row gap-4 p-4 border rounded-xl bg-slate-50">
                <label className="flex items-center gap-2 text-sm font-bold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editForm.is_honorary_leadership}
                    onChange={(e) => setEditForm({...editForm, is_honorary_leadership: e.target.checked})}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  Honorary Leadership (Elected Official)
                </label>
                <label className="flex items-center gap-2 text-sm font-bold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editForm.is_advisory_council}
                    onChange={(e) => setEditForm({...editForm, is_advisory_council: e.target.checked})}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  Advisory Council (Senior Operative)
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-black/50 mb-2">Internal CRM Notes</label>
                <textarea 
                  className="w-full border rounded-lg px-3 py-2 text-sm min-h-[100px] resize-y focus:outline-none focus:ring-2 focus:ring-black/10"
                  placeholder="Add notes about outreach, health, financial status..."
                  value={editForm.admin_notes}
                  onChange={(e) => setEditForm({...editForm, admin_notes: e.target.value})}
                />
              </div>

              <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                <h4 className="font-bold text-blue-900 text-sm mb-3 flex items-center gap-2"><AlertCircle className="w-4 h-4"/> Member Details (Read-only)</h4>
                <div className="grid grid-cols-2 gap-4 text-sm text-blue-800/80">
                  <div><strong className="block text-blue-900/60 text-xs uppercase mb-1">Plan</strong> {(selectedMember.membership_plan || 'free').replace('_', ' ')}</div>
                  <div><strong className="block text-blue-900/60 text-xs uppercase mb-1">Expires</strong> {selectedMember.membership_expires_at ? new Date(selectedMember.membership_expires_at).toLocaleDateString() : 'N/A'}</div>
                  <div><strong className="block text-blue-900/60 text-xs uppercase mb-1">Current Title</strong> {selectedMember.current_title || 'N/A'}</div>
                  <div><strong className="block text-blue-900/60 text-xs uppercase mb-1">Employer</strong> {selectedMember.current_employer || 'N/A'}</div>
                  <div><strong className="block text-blue-900/60 text-xs uppercase mb-1">Phone Number</strong> {selectedMember.phone_number || 'N/A'}</div>
                  <div><strong className="block text-blue-900/60 text-xs uppercase mb-1">Location</strong> {selectedMember.location || 'N/A'}</div>
                  <div><strong className="block text-blue-900/60 text-xs uppercase mb-1">Pronouns</strong> {selectedMember.pronouns || 'N/A'}</div>
                  <div><strong className="block text-blue-900/60 text-xs uppercase mb-1">Experience Level</strong> {selectedMember.experience_level || 'N/A'}</div>
                  <div className="col-span-2"><strong className="block text-blue-900/60 text-xs uppercase mb-1">Skills</strong> {(selectedMember.skills || []).join(', ') || 'N/A'}</div>
                  <div className="col-span-2"><strong className="block text-blue-900/60 text-xs uppercase mb-1">Bio</strong> <p className="line-clamp-3">{selectedMember.bio || 'N/A'}</p></div>
                  <div className="col-span-2"><strong className="block text-blue-900/60 text-xs uppercase mb-1">LinkedIn</strong> {safeUrl(selectedMember.linkedin_url) ? <a href={safeUrl(selectedMember.linkedin_url)} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">View Profile</a> : 'N/A'}</div>
                </div>
              </div>
            </div>

            <div className="p-4 border-t bg-black/5 flex justify-end gap-3 rounded-b-2xl">
              <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
              <Button onClick={handleSave} className="gap-2" disabled={updateMemberMutation.isPending}>
                {updateMemberMutation.isPending ? "Saving..." : <><Save className="w-4 h-4"/> Save CRM Data</>}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Manual Badge Modal */}
      {showBadgeModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="p-6 border-b flex justify-between items-center bg-black/5">
              <h2 className="text-xl font-bold flex items-center gap-2"><Award className="w-5 h-5 text-yellow-500" /> Award Custom Badge</h2>
              <button onClick={() => setShowBadgeModal(false)} className="p-2 hover:bg-black/10 rounded-full"><X className="w-5 h-5"/></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-black/50 mb-1">Member Email</label>
                <select 
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  value={badgeForm.user_email}
                  onChange={e => setBadgeForm({...badgeForm, user_email: e.target.value})}
                >
                  <option value="">Select Member...</option>
                  {members.map(m => <option key={m.user_email} value={m.user_email}>{m.full_name} ({m.user_email})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-bold uppercase text-black/50 mb-1">Badge Name</label>
                  <Input value={badgeForm.badge_name} onChange={e => setBadgeForm({...badgeForm, badge_name: e.target.value})} placeholder="e.g. VIP Sponsor" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-black/50 mb-1">Icon (Emoji)</label>
                  <Input value={badgeForm.badge_icon} onChange={e => setBadgeForm({...badgeForm, badge_icon: e.target.value})} placeholder="🏆" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-black/50 mb-1">Category</label>
                <select className="w-full border rounded-lg px-3 py-2 text-sm" value={badgeForm.category} onChange={e => setBadgeForm({...badgeForm, category: e.target.value})}>
                  <option value="program_completion">Program Completion</option>
                  <option value="skill_achievement">Skill Achievement</option>
                  <option value="leadership">Leadership</option>
                  <option value="community_contribution">Community Contribution</option>
                  <option value="learning_streak">Learning Streak</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-black/50 mb-1">Description / Note</label>
                <textarea 
                  className="w-full border rounded-lg px-3 py-2 text-sm min-h-[80px]"
                  placeholder="Why did they earn this badge?"
                  value={badgeForm.description}
                  onChange={e => setBadgeForm({...badgeForm, description: e.target.value})}
                />
              </div>
            </div>
            <div className="p-4 border-t bg-black/5 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowBadgeModal(false)}>Cancel</Button>
              <Button 
                className="bg-yellow-500 text-black hover:bg-yellow-600 font-bold" 
                disabled={!badgeForm.user_email || !badgeForm.badge_name || awardBadgeMutation.isPending}
                onClick={() => {
                  awardBadgeMutation.mutate(badgeForm);
                  setShowBadgeModal(false);
                }}
              >
                Award Badge
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Block/Ban User Modal */}
      {banModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="p-6 border-b flex justify-between items-center bg-red-50">
              <h2 className="text-xl font-bold flex items-center gap-2 text-red-700">
                <Ban className="w-5 h-5" /> Block User Access
              </h2>
              <button onClick={() => setBanModal(null)} className="p-2 hover:bg-black/10 rounded-full">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="font-bold">{banModal.member.full_name}</div>
                <div className="text-sm text-black/50">{banModal.member.user_email}</div>
              </div>
              {!banModal.user ? (
                <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>
                    This member has no linked user account yet. They may not have registered/logged in.
                    Blocking will take effect once their account exists.
                  </span>
                </div>
              ) : (
                <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>
                    Blocking will immediately prevent this user from accessing GAIN Power. They will see a
                    "suspended" screen on their next visit until you unblock them.
                  </span>
                </div>
              )}
              <div>
                <label className="block text-xs font-bold uppercase text-black/50 mb-1">Reason (shown to the user)</label>
                <textarea
                  className="w-full border rounded-lg px-3 py-2 text-sm min-h-[80px]"
                  placeholder="e.g. Violation of community code of conduct"
                  value={banModal.reason || ""}
                  onChange={(e) => setBanModal({ ...banModal, reason: e.target.value })}
                />
              </div>
            </div>
            <div className="p-4 border-t bg-black/5 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setBanModal(null)}>Cancel</Button>
              <Button
                className="bg-red-600 text-white hover:bg-red-700 font-bold gap-2"
                disabled={!banModal.user || banMutation.isPending}
                onClick={() => banMutation.mutate({ userId: banModal.user.id, reason: banModal.reason || "" })}
              >
                <Ban className="w-4 h-4" /> {banMutation.isPending ? "Blocking..." : "Block User"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}