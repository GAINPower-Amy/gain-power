import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Gift, Zap, Briefcase, Users, Calendar, BookOpen, Award,
  Crown, Copy, Check, ExternalLink, TrendingUp, Star, Sparkles
} from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function MemberPerks() {
  const [user, setUser] = useState(null);
  const [copiedCode, setCopiedCode] = useState(null);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    (async () => {
      const authenticated = await base44.auth.isAuthenticated();
      if (!authenticated) {
        base44.auth.redirectToLogin(window.location.pathname);
        return;
      }
      const me = await base44.auth.me();
      setUser(me);
    })();
  }, []);

  const { data: memberProfile } = useQuery({
    queryKey: ['memberProfile', user?.email],
    queryFn: async () => {
      const mine = await base44.functions.invoke('getMyMemberProfile', {});
      const profiles = (mine?.data || mine)?.profile ? [(mine?.data || mine).profile] : [];
      return profiles[0] || null;
    },
    enabled: !!user?.email,
  });

  const { data: myOrgs } = useQuery({
    queryKey: ['myOrgMemberships', user?.id],
    queryFn: async () => {
      const response = await base44.functions.invoke("getMyOrganizations", {});
      return (response?.data?.organizations || []).map(item => item.membership).filter(Boolean);
    },
    enabled: !!user,
  });

  useEffect(() => {
    if (memberProfile) setProfile(memberProfile);
  }, [memberProfile]);

  const membershipStatus = profile?.status === 'approved' ? 'active' : 'pending';
  const isActive = membershipStatus === 'active';

  // Personal Politics is included with the paid individual plans (Premium and Professional).
  const isPaidIndividual = !!profile?.membership_plan && profile.membership_plan !== 'free';

  // Generate unique discount code based on user email
  const atsDiscountCode = user?.email ? `GAIN-ATS-${user.email.split('@')[0].toUpperCase().slice(0, 8)}` : '';

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const perks = [
    {
      icon: Sparkles,
      title: "Personal Politics",
      description: "Free access to Personal Politics, our AI guide for your political career",
      action: "Open Personal Politics",
      url: "https://personalpolitics.org/",
      premium: true,
      available: isPaidIndividual,
      lockedNote: "Included with the Premium and Professional plans"
    },
    {
      icon: Briefcase,
      title: "ATS Platform Access",
      description: "Get 50% off our professional Applicant Tracking System",
      action: "View Discount",
      code: atsDiscountCode,
      premium: true,
      available: isActive
    },
    {
      icon: Users,
      title: "Directory Listing",
      description: "Create your professional profile in the GAIN Directory",
      action: "Complete Profile",
      link: createPageUrl("MemberProfileEdit"),
      available: true
    },
    {
      icon: Calendar,
      title: "Exclusive Events",
      description: "Priority access to RootsCamp, Career Fairs, and networking events",
      action: "Browse Events",
      link: createPageUrl("Events"),
      available: isActive
    },
    {
      icon: BookOpen,
      title: "Resources Library",
      description: "Access campaign guides, tools, and training materials",
      action: "Explore Resources",
      link: createPageUrl("Resources"),
      available: true
    },
    {
      icon: Award,
      title: "IDEA Awards Eligibility",
      description: "Submit your work for the Powerful IDEA Awards recognition",
      action: "Learn More",
      link: createPageUrl("ProgramIdea"),
      available: isActive
    },
    {
      icon: TrendingUp,
      title: "Job Board Priority",
      description: "Early access to new job postings and featured placements",
      action: "View Jobs",
      link: createPageUrl("Jobs"),
      available: isActive
    }
  ];

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-black flex items-center justify-center">
              <Crown className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Member Perks</h1>
              <p className="text-black/60">Your exclusive GAIN Power benefits</p>
            </div>
          </div>
        </div>

        {/* Status Card */}
        <Card className="mb-8 border-2 border-black/5 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-black">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-purple-600" />
                  Membership Status
                </CardTitle>
                <CardDescription className="mt-2">
                  {user.full_name} • {user.email}
                </CardDescription>
              </div>
              <Badge 
                className={`text-sm px-4 py-1.5 ${
                  isActive 
                    ? 'bg-green-500 hover:bg-green-600 text-white' 
                    : 'bg-yellow-500 hover:bg-yellow-600 text-white'
                }`}
              >
                {isActive ? '✓ Active Member' : 'Pending Approval'}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600">{myOrgs?.length || 0}</div>
                <div className="text-sm text-black/60 mt-1">Organizations</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-black">{perks.filter(p => p.available).length}</div>
                <div className="text-sm text-black/60 mt-1">Unlocked Perks</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600">∞</div>
                <div className="text-sm text-black/60 mt-1">Networking Access</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Premium Perk - ATS Discount */}
        {isActive && atsDiscountCode && (
          <Card className="mb-8 border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-black shadow-xl">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-600 to-black flex items-center justify-center">
                    <Zap className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <Badge className="mb-2 bg-purple-600 text-white">Premium Benefit</Badge>
                    <CardTitle>Applicant Tracking System - 50% Off</CardTitle>
                    <CardDescription className="mt-1">
                      Exclusive member pricing for our professional ATS platform
                    </CardDescription>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="bg-white rounded-lg p-6 border border-purple-200">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="text-sm font-medium text-black/60 mb-1">Your Exclusive Discount Code</div>
                    <div className="text-2xl font-bold font-mono text-purple-600">{atsDiscountCode}</div>
                  </div>
                  <Button
                    onClick={() => copyCode(atsDiscountCode)}
                    variant="outline"
                    className="gap-2"
                  >
                    {copiedCode === atsDiscountCode ? (
                      <>
                        <Check className="w-4 h-4" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        Copy Code
                      </>
                    )}
                  </Button>
                </div>
                <div className="flex gap-3">
                  <Button className="bg-purple-600 hover:bg-purple-700 text-white gap-2">
                    <ExternalLink className="w-4 h-4" />
                    Access ATS Platform
                  </Button>
                  <Button variant="outline">
                    Learn More
                  </Button>
                </div>
              </div>
              <div className="mt-4 text-sm text-black/60">
                <strong>What's included:</strong> Full applicant tracking, interview scheduling, team collaboration,
                reporting dashboard, and unlimited job postings. Normally $199/month, yours for $99/month.
              </div>
            </CardContent>
          </Card>
        )}

        {/* All Perks Grid */}
        <div>
          <h2 className="text-2xl font-bold mb-6">Your Member Benefits</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {perks.map((perk, idx) => {
              const Icon = perk.icon;
              return (
                <Card 
                  key={idx} 
                  className={`relative overflow-hidden transition-all hover:shadow-lg ${
                    !perk.available ? 'opacity-60' : ''
                  } ${perk.premium ? 'border-purple-200' : ''}`}
                >
                  {perk.premium && (
                    <div className="absolute top-3 right-3">
                      <Badge className="bg-purple-600 text-white text-xs">Premium</Badge>
                    </div>
                  )}
                  <CardHeader>
                    <div className="flex items-start gap-4">
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                        perk.premium 
                          ? 'bg-gradient-to-br from-purple-100 to-black' 
                          : 'bg-black/5'
                      }`}>
                        <Icon className={`w-6 h-6 ${
                          perk.premium ? 'text-purple-600' : 'text-black/70'
                        }`} />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-lg">{perk.title}</CardTitle>
                        <CardDescription className="mt-1.5">{perk.description}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {perk.available ? (
                      perk.code ? (
                        <div className="flex items-center gap-2">
                          <code className="flex-1 px-3 py-2 bg-black/5 rounded text-sm font-mono">
                            {perk.code}
                          </code>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => copyCode(perk.code)}
                          >
                            {copiedCode === perk.code ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                          </Button>
                        </div>
                      ) : perk.url ? (
                        <a href={perk.url} target="_blank" rel="noopener noreferrer">
                          <Button variant="outline" className="w-full gap-2">
                            {perk.action}
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                        </a>
                      ) : perk.link ? (
                        <Link to={perk.link}>
                          <Button variant="outline" className="w-full">
                            {perk.action}
                          </Button>
                        </Link>
                      ) : (
                        <Button variant="outline" className="w-full">
                          {perk.action}
                        </Button>
                      )
                    ) : (
                      <div className="text-sm text-black/40 italic">
                        {perk.lockedNote || "Available after membership approval"}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* CTA Section */}
        {!isActive && (
          <Card className="mt-8 bg-gradient-to-r from-purple-600 to-black text-white border-0">
            <CardContent className="pt-6">
              <div className="text-center">
                <Gift className="w-12 h-12 mx-auto mb-4 opacity-90" />
                <h3 className="text-2xl font-bold mb-2">Unlock All Member Perks</h3>
                <p className="text-white/90 mb-6 max-w-2xl mx-auto">
                  Complete your member profile to get approved and access exclusive benefits including ATS discounts,
                  priority event access, and recognition opportunities.
                </p>
                <Link to={createPageUrl("MemberProfileEdit")}>
                  <Button size="lg" className="bg-white text-purple-600 hover:bg-white/90">
                    Complete Profile Now
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}