import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Zap, Clock, ArrowLeft, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import moment from "moment";
import { toast } from "sonner";

export default function MyCredits() {
  const [user, setUser] = useState(null);
  const [loadingBundle, setLoadingBundle] = useState(null);

  useEffect(() => {
    base44.auth.isAuthenticated().then((auth) => {
      if (!auth) {
        base44.auth.redirectToLogin();
      } else {
        base44.auth.me().then(setUser);
      }
    });

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("success") === "true") {
      toast.success("Payment successful! Your credits have been added.");
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const { data: profile } = useQuery({
    queryKey: ["memberProfile", user?.email],
    queryFn: async () => {
      const mine = await base44.functions.invoke('getMyMemberProfile', {});
      const r = (mine?.data || mine)?.profile ? [(mine?.data || mine).profile] : [];
      return r[0];
    },
    enabled: !!user,
  });

  const { data: transactions = [] } = useQuery({
    queryKey: ["creditTransactions", user?.email],
    queryFn: () => base44.entities.CreditTransaction.filter({ user_email: user.email }, "-created_date", 100),
    enabled: !!user,
  });

  const handleBuyCredits = async (bundleId) => {
    setLoadingBundle(bundleId);
    try {
      const res = await base44.functions.invoke("checkoutBoostCredits", {
        bundleId,
        return_url: window.location.origin
      });
      if (res.data.url) {
        window.location.href = res.data.url;
      } else {
        toast.error("Failed to initiate checkout");
      }
    } catch (err) {
      toast.error("An error occurred. Please try again.");
    } finally {
      setLoadingBundle(null);
    }
  };

  const bundles = [
    { id: "50_credits", credits: 50, price: 5, popular: false },
    { id: "200_credits", credits: 200, price: 15, popular: true },
    { id: "500_credits", credits: 500, price: 30, popular: false }
  ];

  if (!user || !profile) {
    return <div className="max-w-4xl mx-auto px-4 py-20 flex justify-center"><div className="animate-spin w-8 h-8 border-4 border-slate-200 border-t-amber-500 rounded-full"></div></div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <Link to="/UserSettings" className="inline-flex items-center gap-1.5 text-sm text-black/40 hover:text-black mb-2">
            <ArrowLeft className="w-4 h-4" /> Back to Settings
          </Link>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Zap className="w-6 h-6 text-amber-500 fill-amber-500" /> My Credits
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="md:col-span-1 bg-amber-50 rounded-2xl p-6 border border-amber-200 flex flex-col justify-center items-center text-center">
          <p className="text-sm font-medium text-amber-800 uppercase tracking-widest mb-2">Current Balance</p>
          <p className="text-5xl font-black text-amber-600 mb-2">{profile.boost_credits || 0}</p>
          <p className="text-xs text-amber-700/80">Available Boost Credits</p>
        </div>
        <div className="md:col-span-2 bg-white rounded-2xl p-6 border border-slate-200">
          <h2 className="text-lg font-bold mb-4">What are Boost Credits?</h2>
          <p className="text-slate-600 text-sm mb-4 leading-relaxed">
            Use credits to boost your Jobs, Posts, or Organization profile across the GAIN Power platform. Boosted content appears at the top of feeds with a special highlight, drastically increasing visibility.
          </p>
          <ul className="text-sm text-slate-600 space-y-2">
            <li className="flex items-center gap-2"><Zap className="w-4 h-4 text-amber-500" /> <strong>7 Days Boost:</strong> 50 credits</li>
            <li className="flex items-center gap-2"><Zap className="w-4 h-4 text-amber-500" /> <strong>30 Days Boost:</strong> 150 credits</li>
          </ul>
        </div>
      </div>

      <h2 className="text-2xl font-bold mb-6">Purchase Credits</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
        {bundles.map(bundle => (
          <div key={bundle.id} className={`bg-white rounded-2xl p-6 border ${bundle.popular ? 'border-amber-400 shadow-md ring-2 ring-amber-400/20' : 'border-slate-200'} flex flex-col text-center relative`}>
            {bundle.popular && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-400 text-amber-900 text-[10px] font-bold uppercase px-3 py-1 rounded-full tracking-widest">Most Popular</span>
            )}
            <Zap className={`w-8 h-8 mx-auto mb-3 ${bundle.popular ? 'text-amber-500 fill-amber-500' : 'text-slate-300'}`} />
            <h3 className="text-xl font-bold text-slate-900">{bundle.credits} Credits</h3>
            <p className="text-3xl font-black mt-2 mb-6">${bundle.price}</p>
            <Button 
              className={`w-full mt-auto ${bundle.popular ? 'bg-amber-400 hover:bg-amber-500 text-amber-950 font-bold' : ''}`}
              disabled={loadingBundle !== null}
              onClick={() => handleBuyCredits(bundle.id)}
              variant={bundle.popular ? "default" : "outline"}
            >
              {loadingBundle === bundle.id ? "Loading..." : "Buy Now"}
            </Button>
          </div>
        ))}
      </div>

      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <Clock className="w-5 h-5 text-slate-400" /> Transaction History
      </h2>
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {transactions.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">
            No transactions found.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {transactions.map(tx => (
              <div key={tx.id} className="p-4 sm:px-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.transaction_type === 'purchase' ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'}`}>
                    {tx.transaction_type === 'purchase' ? <ArrowDownRight className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-slate-900">{tx.description || (tx.transaction_type === 'purchase' ? "Purchased Credits" : "Used Credits")}</p>
                    <p className="text-xs text-slate-500">{moment(tx.created_date).format('MMM D, YYYY • h:mm A')}</p>
                  </div>
                </div>
                <div className={`font-bold text-sm ${tx.transaction_type === 'purchase' ? 'text-green-600' : 'text-slate-900'}`}>
                  {tx.transaction_type === 'purchase' ? '+' : '-'}{tx.amount}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}