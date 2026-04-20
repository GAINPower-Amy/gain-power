import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Shield, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function AdminSpamLog() {
    const [user, setUser] = useState(null);

    useEffect(() => {
        base44.auth.me().then(u => {
            if (u?.role !== "admin") base44.auth.redirectToLogin();
            else setUser(u);
        });
    }, []);

    const { data: logs = [], isLoading } = useQuery({
        queryKey: ["spam-log"],
        queryFn: () => base44.entities.SpamLog.list("-created_date", 100),
        enabled: !!user,
    });

    if (!user) return null;

    return (
        <div className="max-w-5xl mx-auto px-4 py-12">
            <div className="mb-8 flex items-center gap-3">
                <div className="p-3 bg-red-100 text-red-600 rounded-xl">
                    <Shield className="w-6 h-6" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Spam & Bot Log</h1>
                    <p className="text-slate-500 mt-1">Recent honeypot traps and rate-limit hits from the application form.</p>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                {isLoading ? (
                    <div className="p-8 text-center text-slate-400">Loading...</div>
                ) : logs.length === 0 ? (
                    <div className="p-16 text-center">
                        <Shield className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-slate-900">No spam detected</h3>
                        <p className="text-slate-500 mt-1">Your application form is clean.</p>
                    </div>
                ) : (
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                            <tr>
                                <th className="px-6 py-4 font-medium">Timestamp</th>
                                <th className="px-6 py-4 font-medium">IP Address</th>
                                <th className="px-6 py-4 font-medium">Type</th>
                                <th className="px-6 py-4 font-medium">Attempted Email</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {logs.map(log => (
                                <tr key={log.id} className="hover:bg-slate-50">
                                    <td className="px-6 py-4 text-slate-600 whitespace-nowrap">
                                        {new Date(log.created_date).toLocaleString()}
                                    </td>
                                    <td className="px-6 py-4 font-mono text-slate-700 text-xs">
                                        {log.ip_address}
                                    </td>
                                    <td className="px-6 py-4">
                                        <Badge variant={log.type === "honeypot" ? "destructive" : "secondary"}>
                                            {log.type === "honeypot" ? "Honeypot Trap" : "Rate Limited"}
                                        </Badge>
                                    </td>
                                    <td className="px-6 py-4 text-slate-500">
                                        {log.email || "-"}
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