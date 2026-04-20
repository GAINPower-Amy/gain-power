import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Globe, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function AdminDomainAllowlist() {
    const queryClient = useQueryClient();
    const [domain, setDomain] = useState("");
    const [notes, setNotes] = useState("");
    const [user, setUser] = useState(null);

    useEffect(() => {
        base44.auth.me().then(u => {
            if (u?.role !== "admin") base44.auth.redirectToLogin();
            else setUser(u);
        });
    }, []);

    const { data: allowlist = [], isLoading } = useQuery({
        queryKey: ["domain-allowlist"],
        queryFn: () => base44.entities.DomainAllowlist.list("-created_date", 100),
        enabled: !!user,
    });

    const addMutation = useMutation({
        mutationFn: (data) => base44.entities.DomainAllowlist.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(["domain-allowlist"]);
            setDomain("");
            setNotes("");
            toast.success("Domain added to allowlist");
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.DomainAllowlist.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(["domain-allowlist"]);
            toast.success("Domain removed");
        }
    });

    const handleAdd = (e) => {
        e.preventDefault();
        if (!domain) return;
        let cleanDomain = domain.toLowerCase().trim();
        if (cleanDomain.startsWith('@')) cleanDomain = cleanDomain.substring(1);
        addMutation.mutate({ domain: cleanDomain, notes, added_by: user?.email });
    };

    if (!user) return null;

    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <div className="mb-8 flex items-center gap-3">
                <div className="p-3 bg-[#144fd9]/10 text-[#144fd9] rounded-xl">
                    <Globe className="w-6 h-6" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Domain Allowlist</h1>
                    <p className="text-slate-500 mt-1">Manage email domains that are automatically fast-tracked for membership.</p>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-8">
                <h3 className="text-lg font-semibold mb-4">Add New Domain</h3>
                <form onSubmit={handleAdd} className="flex gap-4 items-end">
                    <div className="flex-1 space-y-2">
                        <label className="text-sm font-medium text-slate-700">Domain</label>
                        <Input placeholder="e.g. aclu.org" value={domain} onChange={e => setDomain(e.target.value)} required />
                    </div>
                    <div className="flex-1 space-y-2">
                        <label className="text-sm font-medium text-slate-700">Notes (optional)</label>
                        <Input placeholder="Reason for allowlisting" value={notes} onChange={e => setNotes(e.target.value)} />
                    </div>
                    <Button type="submit" disabled={addMutation.isPending} className="bg-black text-white hover:bg-black/90">
                        <Plus className="w-4 h-4 mr-2" /> Add Domain
                    </Button>
                </form>
                <p className="text-xs text-slate-500 mt-3 italic">Note: All `.org` domains are auto-approved by default.</p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                {isLoading ? (
                    <div className="p-8 text-center text-slate-400">Loading...</div>
                ) : allowlist.length === 0 ? (
                    <div className="p-8 text-center text-slate-400">No domains allowlisted yet.</div>
                ) : (
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                            <tr>
                                <th className="px-6 py-4 font-medium">Domain</th>
                                <th className="px-6 py-4 font-medium">Notes</th>
                                <th className="px-6 py-4 font-medium">Added By</th>
                                <th className="px-6 py-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {allowlist.map(item => (
                                <tr key={item.id} className="hover:bg-slate-50">
                                    <td className="px-6 py-4 font-medium text-slate-900">@{item.domain}</td>
                                    <td className="px-6 py-4 text-slate-500">{item.notes || "-"}</td>
                                    <td className="px-6 py-4 text-slate-500">{item.added_by}</td>
                                    <td className="px-6 py-4 text-right">
                                        <Button variant="ghost" size="icon" className="text-red-500 hover:bg-red-50" onClick={() => deleteMutation.mutate(item.id)}>
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}