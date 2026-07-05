import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, Check, Clock, ArrowRight, Briefcase, ChevronDown, ChevronUp } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { CATEGORY_LABELS } from '@/components/gigs/GigCard';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

export default function GigDetail() {
  const { slug } = useParams();
  const { user } = useAuth();
  const [gig, setGig] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPkg, setSelectedPkg] = useState(0);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [requirements, setRequirements] = useState('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [openFaq, setOpenFaq] = useState(0);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        const results = await base44.entities.Gig.filter({ slug });
        let g = results[0];
        if (!g) {
          try { g = await base44.entities.Gig.get(slug); } catch(e) {}
        }
        setGig(g);
        if (g) {
          const revs = await base44.entities.GigReview.filter({ gig_id: g.id }, '-created_date', 20);
          setReviews(revs);
        }
      } catch (e) {}
      setLoading(false);
    })();
  }, [slug]);

  const isOwner = gig && user && gig.seller_email === user.email;

  const handleCheckout = async () => {
    setProcessing(true);
    setError('');
    try {
      const res = await base44.functions.invoke('checkoutGig', {
        gig_id: gig.id,
        package_index: selectedPkg,
        requirements,
        success_url: `${window.location.origin}/MyGigOrders`
      });
      if (res.data?.url) {
        window.location.href = res.data.url;
      } else {
        setError('Something went wrong. Please try again.');
      }
    } catch (e) {
      setError(e.response?.data?.error || e.message || 'Checkout failed');
    }
    setProcessing(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-black/20 border-t-black rounded-full animate-spin" />
      </div>
    );
  }

  if (!gig) {
    return (
      <div className="text-center py-20">
        <p className="text-black/40 text-lg mb-4">Gig not found.</p>
        <Link to="/GigMarketplace" className="text-[#144fd9] font-semibold">← Back to Marketplace</Link>
      </div>
    );
  }

  const pkg = gig.packages?.[selectedPkg];
  const images = gig.gallery_images?.length ? gig.gallery_images : [];

  return (
    <div className="min-h-screen bg-white">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        <Link to="/GigMarketplace" className="text-sm text-black/50 hover:text-black">← Marketplace</Link>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Gallery + Details */}
        <div className="lg:col-span-2 space-y-8">
          {/* Gallery */}
          {images.length > 0 && (
            <div>
              <div className="aspect-video rounded-xl overflow-hidden bg-slate-100 mb-3">
                <img src={images[activeImage]} alt={gig.title} className="w-full h-full object-cover" />
              </div>
              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto">
                  {images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImage(i)}
                      className={`w-20 h-20 rounded-lg overflow-hidden shrink-0 border-2 ${i === activeImage ? 'border-[#12ccf7]' : 'border-transparent'}`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Title + Seller */}
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#12ccf7]">{CATEGORY_LABELS[gig.category]}</span>
            <h1 className="text-3xl font-black uppercase tracking-tight mt-2 mb-4">{gig.title}</h1>
            <div className="flex items-center gap-3">
              {gig.seller_headshot ? (
                <img src={gig.seller_headshot} alt={gig.seller_name} className="w-10 h-10 rounded-full object-cover" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center"><Briefcase className="w-4 h-4 text-slate-400" /></div>
              )}
              <div>
                <p className="font-semibold text-sm">{gig.seller_name}</p>
                {gig.seller_title && <p className="text-xs text-black/50">{gig.seller_title}</p>}
              </div>
              <div className="flex items-center gap-1 ml-2 pl-3 border-l border-black/10">
                <Star className="w-4 h-4 fill-[#bffa30] text-[#bffa30]" />
                <span className="text-sm font-bold">{gig.rating_avg ? gig.rating_avg.toFixed(1) : 'New'}</span>
                <span className="text-xs text-black/40">({gig.order_count || 0} orders)</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h2 className="text-lg font-bold mb-3">About this gig</h2>
            <p className="text-black/70 leading-relaxed whitespace-pre-wrap">{gig.description}</p>
          </div>

          {/* Tags */}
          {gig.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {gig.tags.map((tag, i) => (
                <span key={i} className="bg-black/5 text-black/60 px-3 py-1 rounded-full text-xs font-medium">{tag}</span>
              ))}
            </div>
          )}

          {/* FAQ */}
          {gig.faq?.length > 0 && (
            <div>
              <h2 className="text-lg font-bold mb-3">FAQ</h2>
              <div className="space-y-2">
                {gig.faq.map((item, i) => (
                  <div key={i} className="border border-black/10 rounded-lg overflow-hidden">
                    <button
                      onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                      className="w-full flex items-center justify-between p-4 text-left text-sm font-semibold hover:bg-black/5"
                    >
                      {item.question}
                      {openFaq === i ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                    </button>
                    {openFaq === i && (
                      <div className="px-4 pb-4 text-sm text-black/60">{item.answer}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews */}
          {reviews.length > 0 && (
            <div>
              <h2 className="text-lg font-bold mb-4">Reviews ({reviews.length})</h2>
              <div className="space-y-4">
                {reviews.map(rev => (
                  <div key={rev.id} className="border border-black/10 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      {rev.reviewer_headshot ? (
                        <img src={rev.reviewer_headshot} alt={rev.reviewer_name} className="w-7 h-7 rounded-full object-cover" />
                      ) : (
                        <div className="w-7 h-7 rounded-full bg-slate-200" />
                      )}
                      <span className="text-sm font-semibold">{rev.reviewer_name}</span>
                      <div className="flex ml-1">
                        {[1,2,3,4,5].map(n => (
                          <Star key={n} className={`w-3 h-3 ${n <= rev.rating ? 'fill-[#bffa30] text-[#bffa30]' : 'text-slate-200'}`} />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-black/70">{rev.review_text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Packages */}
        <div className="lg:col-span-1">
          <div className="sticky top-20 space-y-3">
            {gig.packages?.map((p, i) => (
              <button
                key={i}
                onClick={() => setSelectedPkg(i)}
                className={`w-full text-left rounded-xl border-2 p-4 transition-colors ${
                  i === selectedPkg ? 'border-[#12ccf7] bg-[#12ccf7]/5' : 'border-black/10 hover:border-black/20'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-sm">{p.name}</span>
                  <span className="font-black text-lg">${p.price}</span>
                </div>
                {p.description && <p className="text-xs text-black/60 mb-2">{p.description}</p>}
                <div className="flex items-center gap-3 text-xs text-black/50">
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {p.delivery_days} days</span>
                  {p.revisions && <span className="flex items-center gap-1"><Check className="w-3 h-3" /> {p.revisions} revisions</span>}
                </div>
              </button>
            ))}

            {isOwner ? (
              <Link to={`/GigCreate?edit=${gig.id}`}>
                <Button className="w-full bg-black text-white hover:bg-black/80 rounded-full">Edit Gig</Button>
              </Link>
            ) : (
              <Button
                onClick={() => setCheckoutOpen(true)}
                className="w-full bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full font-bold"
                disabled={!pkg}
              >
                Continue — ${pkg?.price || 0}
              </Button>
            )}
            {!isOwner && pkg && (
              <p className="text-center text-xs text-black/40">
                +${(pkg.price * 0.1).toFixed(2)} service fee · Total ${(pkg.price * 1.1).toFixed(2)}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Checkout Dialog */}
      <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Place Your Order</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="bg-black/5 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-sm">{pkg?.name}</span>
                <span className="font-bold">${pkg?.price}</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-black/50">
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {pkg?.delivery_days} days</span>
                <span className="flex items-center gap-1"><Check className="w-3 h-3" /> {pkg?.revisions || '—'} revisions</span>
              </div>
            </div>
            <div>
              <label className="text-sm font-semibold mb-2 block">Requirements</label>
              <textarea
                value={requirements}
                onChange={e => setRequirements(e.target.value)}
                placeholder="Describe what you need from the seller..."
                rows={4}
                className="w-full border border-black/10 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#12ccf7]"
              />
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-black/50">Service fee (10%)</span>
              <span>${(pkg?.price * 0.1 || 0).toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between font-bold text-base border-t pt-3">
              <span>Total</span>
              <span>${((pkg?.price || 0) * 1.1).toFixed(2)}</span>
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCheckoutOpen(false)}>Cancel</Button>
            <Button onClick={handleCheckout} disabled={processing} className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90">
              {processing ? 'Processing...' : `Pay $${((pkg?.price || 0) * 1.1).toFixed(2)}`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}