import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, Trophy, Plus, Save, X, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const BADGE_TYPES = [
  { name: "Welcome to the Movement", icon: "⭐", category: "program_completion" },
  { name: "Profile Complete", icon: "✅", category: "skill_achievement" },
  { name: "Connector", icon: "🤝", category: "community_contribution" },
  { name: "Recruiter", icon: "📢", category: "community_contribution" },
  { name: "Movement Builder", icon: "🏗️", category: "leadership" },
  { name: "Event Goer", icon: "🎟️", category: "program_completion" },
  { name: "Thought Leader", icon: "💡", category: "skill_achievement" },
  { name: "Skill Magnet", icon: "🧲", category: "skill_achievement" },
  { name: "RootsCamper", icon: "🏕️", category: "program_completion" },
];

export default function AdminBadges() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [isAwarding, setIsAwarding] = useState(false);
  const [awardForm, setAwardForm] = useState({ user_email: "", badge_name: "", note: "" });

  const { data: badges = [], isLoading } = useQuery({
    queryKey: ["admin-all-badges"],
    queryFn: () => base44.entities.Badge.list("-earned_at", 500),
  });

  const awardBadgeMutation = useMutation({
    mutationFn: async (data) => {
      const badgeConfig = BADGE_TYPES.find(b => b.name === data.badge_name);
      const res = await base44.entities.Badge.create({
        user_email: data.user_email,
        badge_name: data.badge_name,
        badge_icon: badgeConfig?.icon || "🏆",
        category: badgeConfig?.category || "leadership",
        description: data.note || "Manually awarded by admin.",
        earned_at: new Date().toISOString()
      });
      await base44.entities.Notification.create({
        user_email: data.user_email,
        type: "comment",
        title: "You earned a new badge!",
        message: `You earned the '${data.badge_name}' badge. ${data.note || "Manually awarded by admin."}`,
        is_read: false
      });
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["admin-all-badges"]);
      toast.success("Badge awarded successfully");
      setIsAwarding(false);
      setAwardForm({ user_email: "", badge_name: "", note: "" });
    },
    onError: (e) => {
      toast.error("Failed to award badge: " + e.message);
    }
  });

  const handleAward = () => {
    if (!awardForm.user_email || !awardForm.badge_name) {
      toast.error("User email and badge type are required");
      return;
    }
    awardBadgeMutation.mutate(awardForm);
  };

  const filteredBadges = badges.filter(b => {
    if (search && !b.user_email?.toLowerCase().includes(search.toLowerCase()) && !b.badge_name?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const badgeCounts = BADGE_TYPES.map(bt => ({
    name: bt.name,
    icon: bt.icon,
    count: badges.filter(b => b.badge_name === bt.name).length
  })).sort((a, b) => b.count - a.count);

  if (isLoading) return <div className="p-10 flex justify-center items-center"><div className="w-8 h-8 border-4 border-black/20 border-t-black rounded-full animate-spin"></div></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3"><Trophy className="w-8 h-8 text-amber-500"/> Badges & Achievements</h1>
          <p className="text-black/60 mt-1">Manage and track community achievements.</p>
        </div>
        <Button onClick={() => setIsAwarding(true)} className="bg-amber-500 hover:bg-amber-600 text-white gap-2 rounded-full font-bold">
          <Plus className="w-4 h-4" /> Award Badge
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-white border rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-3 text-black/60 mb-2"><Trophy className="w-5 h-5" /> Total Badges Awarded</div>
          <div className="text-3xl font-black">{badges.length}</div>
        </div>
        <div className="md:col-span-2 bg-white border rounded-xl p-6 shadow-sm">
          <h3 className="font-semibold text-black/60 mb-4 text-sm uppercase tracking-wider">Most Awarded Badges</h3>
          <div className="flex flex-wrap gap-4">
            {badgeCounts.slice(0, 5).map((bc, idx) => (
              <div key={idx} className="flex items-center gap-2 bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1.5 rounded-full text-sm font-medium">
                <span>{bc.icon}</span> {bc.name} <span className="opacity-50">({bc.count})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b bg-black/5">
          <div className="relative max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-black/40" />
            <Input 
              className="pl-9 bg-white rounded-lg" 
              placeholder="Search by email or badge name..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Badge</TableHead>
              <TableHead>Recipient</TableHead>
              <TableHead>Description / Note</TableHead>
              <TableHead>Earned Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredBadges.map(badge => (
              <TableRow key={badge.id} className="hover:bg-black/5">
                <TableCell>
                  <div className="flex items-center gap-2 font-medium">
                    <span className="text-xl">{badge.badge_icon}</span> {badge.badge_name}
                  </div>
                </TableCell>
                <TableCell className="font-mono text-xs">{badge.user_email}</TableCell>
                <TableCell>
                  <span className="text-xs text-black/60 line-clamp-1 max-w-xs" title={badge.description}>{badge.description}</span>
                </TableCell>
                <TableCell className="text-xs text-black/50">
                  {new Date(badge.earned_at).toLocaleString()}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {filteredBadges.length === 0 && (
          <div className="p-8 text-center text-black/40">No badges found matching your search.</div>
        )}
      </div>

      {isAwarding && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setIsAwarding(false)}>
          <div className="bg-white rounded-2xl w-full max-w-md flex flex-col shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b flex justify-between items-center bg-black/5">
              <h2 className="text-xl font-bold flex items-center gap-2"><Trophy className="w-5 h-5 text-amber-500" /> Manually Award Badge</h2>
              <button onClick={() => setIsAwarding(false)} className="p-2 hover:bg-black/10 rounded-full">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-black/50 mb-2">Member Email</label>
                <Input 
                  placeholder="user@example.com"
                  value={awardForm.user_email}
                  onChange={(e) => setAwardForm({...awardForm, user_email: e.target.value})}
                  className="rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-black/50 mb-2">Badge Type</label>
                <Select value={awardForm.badge_name} onValueChange={v => setAwardForm({...awardForm, badge_name: v})}>
                  <SelectTrigger className="rounded-lg">
                    <SelectValue placeholder="Select a badge" />
                  </SelectTrigger>
                  <SelectContent>
                    {BADGE_TYPES.map(b => (
                      <SelectItem key={b.name} value={b.name}>
                        {b.icon} {b.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-black/50 mb-2">Custom Note / Description</label>
                <Input 
                  placeholder="e.g. For outstanding leadership in the recent campaign."
                  value={awardForm.note}
                  onChange={(e) => setAwardForm({...awardForm, note: e.target.value})}
                  className="rounded-lg"
                />
              </div>
            </div>
            <div className="p-4 border-t bg-black/5 flex justify-end gap-3 rounded-b-2xl">
              <Button variant="outline" onClick={() => setIsAwarding(false)} className="rounded-full">Cancel</Button>
              <Button onClick={handleAward} disabled={awardBadgeMutation.isPending} className="bg-amber-500 hover:bg-amber-600 text-white rounded-full font-bold">
                {awardBadgeMutation.isPending ? "Awarding..." : "Award Badge"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}