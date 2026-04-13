import React from "react";
import { Globe, Users, Award, Shield } from "lucide-react";
import ContactForm from "@/components/shared/ContactForm";
import { appParams } from "@/lib/app-params";

export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-12">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">About GAINPower</h1>
        <p className="text-black/50 mt-3 max-w-2xl leading-relaxed">
          Grassroots Advocacy, Initiatives and Network (GAIN) is a professional network and leadership development platform for people working to strengthen democracy. We connect pro-democracy leaders, provide training and resources, and build the relationships that power progressive movements.
        </p>
        
        <div className="mt-8 bg-blue-50 border border-blue-200 p-6 rounded-xl">
          <h2 className="text-lg font-bold text-blue-900 mb-2">Stripe Webhook URL</h2>
          <p className="text-sm text-blue-800 mb-4">
            Copy the full URL below and paste it into your Stripe Dashboard under Developers &gt; Webhooks &gt; Add an endpoint.
          </p>
          <div className="bg-white px-4 py-3 rounded border border-blue-100 font-mono text-sm break-all select-all flex items-center justify-between">
            <span>{appParams.appBaseUrl}/functions/stripeWebhook</span>
            <button 
              onClick={() => {
                navigator.clipboard.writeText(`${appParams.appBaseUrl}/functions/stripeWebhook`);
                alert('URL copied to clipboard!');
              }}
              className="ml-4 bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700"
            >
              Copy
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
        {[
          { icon: Globe, title: "Our Mission", desc: "Build a thriving network where pro-democracy professionals connect, learn from each other, and develop as leaders committed to strengthening democratic institutions and progressive movements." },
          { icon: Users, title: "Our Community", desc: "Campaign professionals, organizers, advocates, consultants, and leaders across the pro-democracy movement — united by shared values and a commitment to learning and growing together." },
          { icon: Award, title: "Our Programs", desc: "Leadership development through IDEA Awards, skills training at RootsCamp, professional networking at Career Fairs, and year-round workshops, webinars, and learning resources." },
          { icon: Shield, title: "Our Values", desc: "Democracy, equity, inclusion, and leadership excellence. We welcome anyone committed to these principles and explicitly exclude Trump/MAGA authoritarianism." },
        ].map((item) => (
          <div key={item.title} className="border border-black/8 rounded-xl p-6">
            <item.icon className="w-8 h-8 text-[#12ccf7]" />
            <h3 className="font-semibold mt-4">{item.title}</h3>
            <p className="text-sm text-black/50 mt-2 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-16 mb-16">
        <ContactForm />
      </div>

      <div className="border-t border-black/10 pt-12">
        <h2 className="text-2xl font-bold mb-4">Community Standards</h2>
        <p className="text-sm text-black/50 leading-relaxed mb-4">
          GAINPower is a pro-democracy community for people working to strengthen elections, advocacy, and governing. We reject traditional left/right framing in favor of shared democratic values:
        </p>
        <ul className="text-sm text-black/50 leading-relaxed space-y-2 mb-8 ml-6">
          <li>• <strong>We stand for:</strong> Free and fair elections, voting rights, civic participation, transparent governance, and the rule of law</li>
          <li>• <strong>We oppose:</strong> Authoritarianism, election denial, voter suppression, and anti-democratic movements including Trump/MAGA</li>
          <li>• <strong>We welcome:</strong> Anyone committed to these principles — consultants, campaigns, nonprofits, advocates — regardless of where you fall on outdated political spectrums</li>
        </ul>
        <p className="text-sm text-black/50 leading-relaxed mb-8">
          By using GAINPower, you affirm your commitment to democratic values and agree that this is not a space for right-wing authoritarian politics. Organizations or individuals promoting Trump/MAGA ideology are not permitted.
        </p>
        
        <h2 className="text-2xl font-bold mb-4">Terms of Service</h2>
        <p className="text-sm text-black/50 leading-relaxed mb-8">
          Use of this platform constitutes acceptance of our community standards and values alignment. We reserve the right to remove content or accounts that violate these principles. Full terms available upon request.
        </p>
        
        <h2 className="text-2xl font-bold mb-4">Privacy Policy</h2>
        <p className="text-sm text-black/50 leading-relaxed">
          We take your privacy seriously. Personal information is used only for platform functionality, communication, and improving our services. We never sell your data. For detailed information, contact us.
        </p>
      </div>
    </div>
  );
}