import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Award, Search, Plus, Trash2, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const BADGES = {
  WELCOME: { name: "Welcome to the Movement", icon: "⭐", category: "program_completion" },
  PROFILE: { name: "Profile Complete", icon: "✅", category: "skill_achievement" },
  CONNECTOR: { name: "Connector", icon: "🤝", category: "community_contribution" },
  RECRUITER: { name: "Recruiter", icon: "📣", category: "community_contribution" },
  MOVEMENT_BUILDER: { name: "Movement Builder", icon: "🔥", category: "leadership" },
  EVENT_GOER: { name: "Event Goer", icon: "🎟️", category: "program_completion" },
  THOUGHT_LEADER: { name: "Thought Leader", icon: "💡", category: "skill_achievement" },
  SKILL_MAGNET: { name: "Skill Magnet", icon: "🧲", category: "skill_achievement" },
  ROOTSCAMPER: { name: "RootsCamper", icon: "⛺", category: "program_completion" },
};

export default function AdminBadges() {
  const [user, setUser] = useState(null);
  const [search, setSearch] = useState("");
  const [awardDialogOpen, setAwardDialogOpen] = useState(false);
  const [awardForm, setAwardForm] = useState({ user_email: "", badge_key: "", note: "" });
  const queryClient = useQueryClient();

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin();
      const me = await base44.auth.me();
      if (me.role !== "admin") return window.location.href = "/";
      setUser(me);
    })();
  }, []);

  const { data: badges = [], isLoading } = useQuery({
    queryKey: ["admin-badges"],
    queryFn: () => base44.entities.Badge.filter({}, "-earned_at", 500),
    enabled: !!user,
  });

  const deleteBadge = useMutation({
    mutationFn: (id) => base44.entities.Badge.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-badges"] });
      toast.success("Badge removed");
    }
  });

  const updateBadgeStatus = useMutation({
    mutationFn: async ({ id, status, badge }) => {
      await base44.entities.Badge.update(id, { status });
      if (status === 'approved') {
        await base44.entities.Notification.create({
          user_email: badge.user_email,
          type: "badge",
          title: "You earned a new badge!",
          message: `You earned the '${badge.badge_name}' badge!`,
          link: `/member/${encodeURIComponent(badge.user_email)}`
        });
      }
    },
    onSuccess: (_, { status }) => {
      queryClient.invalidateQueries({ queryKey: ["admin-badges"] });
      toast.success(status === 'approved' ? "Badge approved" : "Badge rejected");
    }
  });

  const awardBadge = useMutation({
    mutationFn: async (data) => {
      const bInfo = BADGES[data.badge_key];
      await base44.entities.Badge.create({
        user_email: data.user_email,
        badge_name: bInfo.name,
        badge_icon: bInfo.icon,
        category: bInfo.category,
        description: `Manually awarded. Note: ${data.note}`,
        admin_note: data.note,
        status: "approved",
        earned_at: new Date().toISOString()
      });
      await base44.entities.Notification.create({
        user_email: data.user_email,
        type: "badge",
        title: "You earned a new badge!",
        message: `You earned the '${bInfo.name}' badge!`,
        link: `/member/${encodeURIComponent(data.user_email)}`
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-badges"] });
      toast.success("Badge awarded successfully");
      setAwardDialogOpen(false);
      setAwardForm({ user_email: "", badge_key: "", note: "" });
    },
    onError: (err) => toast.error(err.message)
  });

  if (!user) return null;

  // Analytics
  const approvedBadgesList = badges.filter(b => b.status === "approved" || !b.status);
  const pendingBadgesList = badges.filter(b => b.status === "pending");

  const badgeCounts = approvedBadgesList.reduce((acc, b) => {
    acc[b.badge_name] = (acc[b.badge_name] || 0) + 1;
    return acc;
  }, {});

  const filteredApproved = approvedBadgesList.filter(b => 
    b.user_email.toLowerCase().includes(search.toLowerCase()) || 
    b.badge_name.toLowerCase().includes(search.toLowerCase())
  );
  
  const filteredPending = pendingBadgesList.filter(b => 
    b.user_email.toLowerCase().includes(search.toLowerCase()) || 
    b.badge_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Award className="w-6 h-6 text-amber-500" />
            Badge Administration
          </h1>
          <p className="text-black/50">Overview of all badges awarded to community members</p>
        </div>
        
        <Dialog open={awardDialogOpen} onOpenChange={setAwardDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="w-4 h-4" /> Manual Award</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Award Badge Manually</DialogTitle>
              <DialogDescription>Give a specific badge to a user.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <label className="text-xs font-semibold uppercase text-black/50">User Email</label>
                <Input value={awardForm.user_email} onChange={e => setAwardForm({...awardForm, user_email: e.target.value})} placeholder="user@example.com" />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-black/50">Badge</label>
                <Select value={awardForm.badge_key} onValueChange={v => setAwardForm({...awardForm, badge_key: v})}>
                  <SelectTrigger><SelectValue placeholder="Select badge" /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(BADGES).map(([key, b]) => (
                      <SelectItem key={key} value={key}>{b.icon} {b.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-black/50">Admin Note</label>
                <Input value={awardForm.note} onChange={e => setAwardForm({...awardForm, note: e.target.value})} placeholder="Reason for awarding..." />
              </div>
              <Button onClick={() => awardBadge.mutate(awardForm)} disabled={!awardForm.user_email || !awardForm.badge_key || awardBadge.isPending} className="w-full">
                Award Badge
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid md:grid-cols-4 gap-4 mb-8">
        {Object.entries(BADGES).slice(0, 4).map(([key, b]) => (
          <Card key={key}>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs text-black/50 uppercase">{b.icon} {b.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{badgeCounts[b.name] || 0}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Awards</CardTitle>
            <div className="relative w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-black/40" />
              <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search email or badge..." className="pl-9 h-9" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="pending" className="w-full">
            <TabsList className="mb-4">
              <TabsTrigger value="pending">Pending Proposals ({pendingBadgesList.length})</TabsTrigger>
              <TabsTrigger value="approved">Approved Badges ({approvedBadgesList.length})</TabsTrigger>
            </TabsList>
            
            <TabsContent value="pending" className="space-y-2">
              {filteredPending.map(b => (
                <div key={b.id} className="flex items-center justify-between p-3 border rounded-lg bg-amber-50/50 hover:bg-amber-50">
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">{b.badge_icon}</div>
                    <div>
                      <p className="font-semibold text-sm">{b.badge_name}</p>
                      <p className="text-xs text-black/50">{b.user_email}</p>
                      {b.description && <p className="text-xs text-black/60 mt-0.5">{b.description}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-black/40 mr-2">{new Date(b.earned_at).toLocaleDateString()}</span>
                    <Button variant="outline" size="sm" onClick={() => { if(confirm("Approve this badge?")) updateBadgeStatus.mutate({ id: b.id, status: 'approved', badge: b }) }} className="text-green-600 border-green-200 hover:bg-green-50 h-8 gap-1">
                      <Check className="w-4 h-4" /> Approve
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => { if(confirm("Reject this badge?")) updateBadgeStatus.mutate({ id: b.id, status: 'rejected', badge: b }) }} className="text-red-500 border-red-200 hover:bg-red-50 h-8 w-8 p-0">
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
              {filteredPending.length === 0 && (
                <p className="text-center py-8 text-black/40 text-sm">No pending badge proposals.</p>
              )}
            </TabsContent>
            
            <TabsContent value="approved" className="space-y-2">
              {filteredApproved.map(b => (
                <div key={b.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-black/[0.02]">
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">{b.badge_icon}</div>
                    <div>
                      <p className="font-semibold text-sm">{b.badge_name}</p>
                      <p className="text-xs text-black/50">{b.user_email}</p>
                      {b.admin_note && <p className="text-xs text-amber-600 mt-0.5">Note: {b.admin_note}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-black/40">{new Date(b.earned_at).toLocaleDateString()}</span>
                    <Button variant="ghost" size="sm" onClick={() => { if(confirm("Remove this badge?")) deleteBadge.mutate(b.id) }} className="text-red-500 h-8 w-8 p-0">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
              {filteredApproved.length === 0 && (
                <p className="text-center py-8 text-black/40 text-sm">No badges found matching your search.</p>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}