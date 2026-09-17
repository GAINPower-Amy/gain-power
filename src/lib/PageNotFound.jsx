import { useLocation, Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import NotFoundJobsTeaser from '@/components/shared/NotFoundJobsTeaser';
import { House, Briefcase, ArrowRight } from 'lucide-react';

export default function PageNotFound({}) {
    const location = useLocation();
    const pageName = location.pathname.substring(1);

    const { data: authData, isFetched } = useQuery({
        queryKey: ['user'],
        queryFn: async () => {
            try {
                const user = await base44.auth.me();
                return { user, isAuthenticated: true };
            } catch (error) {
                return { user: null, isAuthenticated: false };
            }
        }
    });

    return (
        <div className="min-h-screen bg-white text-black px-6 py-16 flex justify-center">
            <div className="w-full max-w-2xl flex flex-col items-center text-center">
                <Link to="/" className="text-[10px] font-black uppercase tracking-[0.3em] text-black/40 hover:text-black transition-colors">
                    GAIN Power
                </Link>

                <h1 className="text-7xl sm:text-8xl font-black leading-none mt-6">
                    404
                </h1>
                <div className="h-1.5 w-24 bg-[#12ccf7] mt-5" />

                <h2 className="text-3xl sm:text-4xl font-black mt-6">
                    This page isn't on the ballot.
                </h2>
                <p className="text-black/60 mt-3 leading-relaxed">
                    We couldn't find <span className="font-bold text-black break-all">/{pageName}</span> — the link may be old, mistyped, or the page has moved.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3 mt-7">
                    <button
                        onClick={() => window.location.href = '/'}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-black text-white text-sm font-bold uppercase tracking-wide hover:bg-black/80 transition-colors"
                    >
                        <House className="w-4 h-4" /> Go Home
                    </button>
                    <Link
                        to="/jobs"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#12ccf7] text-black text-sm font-bold uppercase tracking-wide hover:bg-[#12ccf7]/85 transition-colors"
                    >
                        <Briefcase className="w-4 h-4" /> Find a Job
                    </Link>
                </div>

                <div className="mt-12 w-full flex flex-col items-center">
                    <NotFoundJobsTeaser />
                </div>

                {isFetched && authData.isAuthenticated && authData.user?.role === 'admin' && (
                    <div className="mt-12 w-full max-w-lg text-left p-4 bg-black/5 rounded-xl border border-black/10">
                        <div className="flex items-start gap-3">
                            <div className="w-4 h-4 rounded-full bg-[#eb00b0]/20 flex items-center justify-center mt-1 shrink-0">
                                <div className="w-1.5 h-1.5 rounded-full bg-[#eb00b0]" />
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm font-black">Admin note</p>
                                <p className="text-sm text-black/60 leading-relaxed">
                                    This route isn't registered in the app, so visitors land here. Add it, restore it, or point a link at the right page.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                <Link
                    to="/contact"
                    className="inline-flex items-center gap-1 text-xs font-bold text-black/45 hover:text-black mt-10 transition-colors"
                >
                    Think this page should exist? Tell us <ArrowRight className="w-3 h-3" />
                </Link>
            </div>
        </div>
    );
}