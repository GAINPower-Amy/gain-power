import React from "react";
import { Globe, Users, Award, Shield } from "lucide-react";

export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-12">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">About GAINPower</h1>
        <p className="text-black/50 mt-3 max-w-2xl leading-relaxed">
          Grassroots Advocacy, Initiatives and Network (GAIN) is the premier directory and community platform for Democratic and progressive campaigns, causes, and the organizations that power them.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
        {[
          { icon: Globe, title: "Our Mission", desc: "To strengthen progressive infrastructure by connecting organizations, talent, and resources across the Democratic ecosystem." },
          { icon: Users, title: "Our Community", desc: "Hundreds of organizations — from political consulting firms to nonprofits — and thousands of professionals dedicated to progressive change." },
          { icon: Award, title: "Our Programs", desc: "From the Powerful IDEA Awards to RootsCamp and Virtual Career Fairs, we create opportunities for learning, recognition, and connection." },
          { icon: Shield, title: "Our Values", desc: "Pro-democracy, inclusive, transparent. We maintain a values-based platform that supports reproductive freedom, racial justice, climate action, and more." },
        ].map((item) => (
          <div key={item.title} className="border border-black/8 rounded-xl p-6">
            <item.icon className="w-8 h-8 text-[#12ccf7]" />
            <h3 className="font-semibold mt-4">{item.title}</h3>
            <p className="text-sm text-black/50 mt-2 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="border-t border-black/10 pt-12">
        <h2 className="text-2xl font-bold mb-4">Terms of Service</h2>
        <p className="text-sm text-black/50 leading-relaxed mb-8">
          By using GAINPower, you agree to our community guidelines and values alignment. This platform is values-based and pro-democracy; organizations or content promoting Trump/MAGA/right-wing partisan efforts are not permitted. Full terms available upon request.
        </p>
        <h2 className="text-2xl font-bold mb-4">Privacy Policy</h2>
        <p className="text-sm text-black/50 leading-relaxed">
          We take your privacy seriously. Personal information is used only for platform functionality, communication, and improving our services. We never sell your data. For detailed information, contact us.
        </p>
      </div>
    </div>
  );
}