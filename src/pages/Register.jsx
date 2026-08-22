import React from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { ShieldCheck } from "lucide-react";

export default function Register() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-6">
      <div className="w-full max-w-md text-center">
        <ShieldCheck className="w-12 h-12 mx-auto mb-5 text-[#144fd9]" />
        <h1 className="text-3xl font-black tracking-tight text-black">Create or access your GAIN ID</h1>
        <p className="text-black/60 mt-3 mb-7">Account creation and sign-in are handled securely through GAIN ID.</p>
        <Button className="w-full h-12 font-bold bg-[#144fd9] text-white" onClick={() => base44.auth.loginWithProvider("sso", "/")}>
          <ShieldCheck className="w-5 h-5 mr-2" />
          Continue with GAIN ID
        </Button>
      </div>
    </div>
  );
}
