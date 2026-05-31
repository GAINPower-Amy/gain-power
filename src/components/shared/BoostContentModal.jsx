import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Zap, X, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function BoostContentModal({ 
    isOpen, 
    onClose, 
    entityType, 
    entityId, 
    currentBoostedUntil,
    title 
}) {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(false);
    const queryClient = useQueryClient();

    useEffect(() => {
        if (isOpen) {
            loadProfile();
        }
    }, [isOpen]);

    const loadProfile = async () => {
        const user = await base44.auth.me();
        if (user) {
            const profiles = await base44.entities.MemberProfile.filter({ user_email: user.email });
            if (profiles.length > 0) {
                setProfile(profiles[0]);
            }
        }
    };

    const handleBoost = async (days, cost) => {
        if (!profile) return;
        
        if ((profile.boost_credits || 0) < cost) {
            toast.error("Not enough credits to boost this content.");
            return;
        }

        setLoading(true);
        try {
            // Deduct credits
            await base44.entities.MemberProfile.update(profile.id, {
                boost_credits: (profile.boost_credits || 0) - cost
            });

            // Calculate new boosted_until
            let startDate = new Date();
            if (currentBoostedUntil && new Date(currentBoostedUntil) > startDate) {
                startDate = new Date(currentBoostedUntil);
            }
            startDate.setDate(startDate.getDate() + days);
            
            // Update entity
            await base44.entities[entityType].update(entityId, {
                boosted_until: startDate.toISOString()
            });

            // Log transaction
            await base44.entities.CreditTransaction.create({
                user_email: profile.user_email,
                amount: cost,
                transaction_type: 'usage',
                description: `Boosted ${entityType} (${title}) for ${days} days`
            });

            toast.success(`Successfully boosted for ${days} days!`);
            
            // Invalidate queries
            queryClient.invalidateQueries();
            
            onClose();
        } catch (error) {
            toast.error("An error occurred while boosting.");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const isBoosted = currentBoostedUntil && new Date(currentBoostedUntil) > new Date();

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-xl font-bold">
                        <Zap className="w-5 h-5 text-amber-500 fill-amber-500" /> 
                        Boost Content
                    </DialogTitle>
                </DialogHeader>

                <div className="py-4 space-y-6">
                    <div>
                        <p className="text-sm text-slate-600 mb-1">You are boosting:</p>
                        <p className="font-medium text-slate-900 line-clamp-2">{title}</p>
                        
                        {isBoosted && (
                            <div className="mt-3 bg-amber-50 text-amber-800 p-3 rounded-lg flex items-start gap-2 text-sm">
                                <Zap className="w-4 h-4 mt-0.5 shrink-0" />
                                <div>
                                    <p className="font-semibold">Currently Boosted</p>
                                    <p>Until {new Date(currentBoostedUntil).toLocaleDateString()}</p>
                                    <p className="mt-1 text-xs opacity-80">Buying another boost will extend this date.</p>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex justify-between items-center">
                        <div>
                            <p className="text-sm text-slate-600">Your Available Credits</p>
                            <p className="text-2xl font-bold text-slate-900">{profile?.boost_credits || 0}</p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <p className="text-sm font-semibold text-slate-900">Select Boost Duration</p>
                        
                        <div className="grid grid-cols-2 gap-3">
                            <button 
                                onClick={() => handleBoost(7, 50)}
                                disabled={loading}
                                className="border border-slate-200 hover:border-[#12ccf7] hover:bg-[#12ccf7]/5 rounded-xl p-4 text-left transition-all relative overflow-hidden group"
                            >
                                <p className="font-bold text-slate-900 mb-1">7 Days</p>
                                <p className="text-sm text-slate-500 flex items-center gap-1">
                                    <Zap className="w-3 h-3 text-slate-400" /> 50 credits
                                </p>
                            </button>
                            
                            <button 
                                onClick={() => handleBoost(30, 150)}
                                disabled={loading}
                                className="border border-slate-200 hover:border-amber-400 hover:bg-amber-50 rounded-xl p-4 text-left transition-all relative overflow-hidden group"
                            >
                                <div className="absolute top-0 right-0 bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-bl-lg">SAVE 25%</div>
                                <p className="font-bold text-slate-900 mb-1">30 Days</p>
                                <p className="text-sm text-slate-500 flex items-center gap-1">
                                    <Zap className="w-3 h-3 text-slate-400" /> 150 credits
                                </p>
                            </button>
                        </div>
                    </div>

                    {(profile?.boost_credits || 0) < 50 && (
                        <div className="bg-red-50 text-red-800 p-3 rounded-lg flex items-start gap-2 text-sm">
                            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                            <div>
                                <p>You don't have enough credits.</p>
                                <a href="/MyCredits" className="font-bold underline text-red-900 mt-1 inline-block">Purchase more credits here</a>
                            </div>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}