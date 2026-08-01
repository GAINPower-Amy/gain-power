import React from "react";
import { useAuth } from "@/lib/AuthContext";
import { ShieldBan, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";

export default function BannedScreen() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 px-4">
      <div className="max-w-md w-full text-center bg-white rounded-2xl shadow-2xl p-8">
        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-6">
          <ShieldBan className="w-8 h-8 text-red-600" />
        </div>
        <h1 className="text-2xl font-black text-slate-900 mb-3">Your account has been suspended</h1>
        <p className="text-slate-600 text-sm leading-relaxed mb-2">
          Your access to GAIN Power has been blocked by an administrator.
        </p>
        {user?.ban_reason && (
          <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-xl text-left">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Reason</p>
            <p className="text-sm text-slate-700">{user.ban_reason}</p>
          </div>
        )}
        <p className="text-slate-500 text-xs mt-6 mb-6">
          If you believe this is a mistake, please reach out to the GAIN Power team.
        </p>
        <Button onClick={() => base44.auth.logout()} variant="outline" className="w-full gap-2">
          <LogOut className="w-4 h-4" /> Sign out
        </Button>
      </div>
    </div>
  );
}