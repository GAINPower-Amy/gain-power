import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Star, Check, Clock, RotateCcw, MessageSquare } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { safeUrl } from '@/lib/safeUrl';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

const STATUS_STYLES = {
  in_progress: 'bg-blue-100 text-blue-700',
  delivered: 'bg-amber-100 text-amber-700',
  revision_requested: 'bg-orange-100 text-orange-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
  disputed: 'bg-red-100 text-red-700'
};

export default function MyGigOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewOrder, setReviewOrder] = useState(null);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewedOrders, setReviewedOrders] = useState(new Set());
  const [submitting, setSubmitting] = useState(false);

  const loadOrders = async () => {
    if (!user) return;
    try {
      const data = await base44.entities.GigOrder.filter({ buyer_email: user.email }, '-created_date', 50);
      setOrders(data);
      // Check which orders have reviews
      if (data.length) {
        const reviewChecks = await Promise.all(
          data.filter(o => o.status === 'completed').map(o =>
            base44.entities.GigReview.filter({ order_id: o.id }, null, 1).then(r => ({ id: o.id, hasReview: r.length > 0 }))
          )
        );
        setReviewedOrders(new Set(reviewChecks.filter(r => r.hasReview).map(r => r.id)));
      }
    } catch(e) {}
    setLoading(false);
  };

  useEffect(() => { loadOrders(); }, [user]);

  const acceptDelivery = async (order) => {
    await base44.functions.invoke('transitionGigOrder', {
      order_id: order.id,
      action: 'accept_delivery',
    });
    loadOrders();
  };

  const requestRevision = async (order) => {
    await base44.functions.invoke('transitionGigOrder', {
      order_id: order.id,
      action: 'request_revision',
    });
    loadOrders();
  };

  const submitReview = async () => {
    setSubmitting(true);
    try {
      const profiles = await base44.entities.MemberProfile.filter({ user_email: user.email }, null, 1);
      const profile = profiles[0];
      await base44.entities.GigReview.create({
        gig_id: reviewOrder.gig_id,
        order_id: reviewOrder.id,
        reviewer_email: user.email,
        reviewer_name: profile?.full_name || user.full_name || user.email,
        reviewer_headshot: profile?.headshot || '',
        seller_email: reviewOrder.seller_email,
        rating,
        review_text: reviewText
      });
      // Update gig rating
      const gig = await base44.entities.Gig.get(reviewOrder.gig_id);
      if (gig) {
        const newCount = (gig.rating_count || 0) + 1;
        const newAvg = ((gig.rating_avg || 0) * (gig.rating_count || 0) + rating) / newCount;
        await base44.entities.Gig.update(reviewOrder.gig_id, {
          rating_avg: Math.round(newAvg * 10) / 10,
          rating_count: newCount
        });
      }
      setReviewedOrders(prev => new Set([...prev, reviewOrder.id]));
      setReviewOrder(null);
      setRating(5);
      setReviewText('');
    } catch(e) {}
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-black/20 border-t-black rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-3xl font-black uppercase tracking-tight mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-black/40 mb-4">You haven't placed any orders yet.</p>
          <Link to="/GigMarketplace"><Button className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full">Browse Gigs</Button></Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map(order => (
            <div key={order.id} className="border border-black/10 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <Link to={`/gig/${order.gig_slug || order.gig_id}`} className="font-semibold text-sm hover:text-[#144fd9]">{order.gig_title}</Link>
                <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${STATUS_STYLES[order.status] || 'bg-slate-100'}`}>{order.status.replace(/_/g, ' ')}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-black/50 mb-3">
                <div><span className="text-black/30">Seller:</span> {order.seller_name}</div>
                <div><span className="text-black/30">Package:</span> {order.package_name}</div>
                <div><span className="text-black/30">Total:</span> <span className="font-bold">${order.total_price?.toFixed(2)}</span></div>
                <div><span className="text-black/30">Delivery:</span> {order.delivery_days} days</div>
              </div>

              {order.requirements && (
                <div className="bg-black/5 rounded-lg p-3 mb-3 text-sm">
                  <p className="text-xs font-bold text-black/40 uppercase mb-1">Your Requirements</p>
                  <p className="text-black/70">{order.requirements}</p>
                </div>
              )}

              {order.delivery_message && (
                <div className="bg-green-50 rounded-lg p-3 mb-3 text-sm">
                  <p className="text-xs font-bold text-green-600 uppercase mb-1">Delivery from Seller</p>
                  <p className="text-black/70">{order.delivery_message}</p>
                  {order.delivery_files?.length > 0 && (
                    <div className="flex gap-3 mt-2">
                      {order.delivery_files.map((f, i) => safeUrl(f) && (
                        <a key={i} href={safeUrl(f)} target="_blank" rel="noopener noreferrer" className="text-xs text-[#144fd9] underline flex items-center gap-1">
                          <Check className="w-3 h-3" /> File {i+1}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Actions */}
              {order.status === 'delivered' && (
                <div className="flex gap-2">
                  <Button onClick={() => acceptDelivery(order)} className="bg-green-600 text-white hover:bg-green-700 rounded-full text-sm">
                    <Check className="w-4 h-4 mr-1" /> Accept Delivery
                  </Button>
                  <Button onClick={() => requestRevision(order)} variant="outline" className="rounded-full text-sm">
                    <RotateCcw className="w-4 h-4 mr-1" /> Request Revision
                  </Button>
                </div>
              )}

              {order.status === 'completed' && !reviewedOrders.has(order.id) && (
                <Button onClick={() => setReviewOrder(order)} className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full text-sm">
                  <MessageSquare className="w-4 h-4 mr-1" /> Leave a Review
                </Button>
              )}

              {order.status === 'completed' && reviewedOrders.has(order.id) && (
                <p className="text-xs text-green-600 flex items-center gap-1"><Check className="w-3 h-3" /> Review submitted</p>
              )}

              {order.status === 'in_progress' && (
                <p className="text-xs text-black/40 flex items-center gap-1"><Clock className="w-3 h-3" /> Waiting for seller to deliver</p>
              )}
              {order.status === 'revision_requested' && (
                <p className="text-xs text-orange-600 flex items-center gap-1"><Clock className="w-3 h-3" /> Revision requested — waiting for seller</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Review Dialog */}
      <Dialog open={!!reviewOrder} onOpenChange={(o) => !o && setReviewOrder(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Review Your Experience</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-black/50">How was your experience with {reviewOrder?.seller_name}?</p>
            <div className="flex gap-2">
              {[1,2,3,4,5].map(n => (
                <button key={n} onClick={() => setRating(n)} className="p-1">
                  <Star className={`w-8 h-8 ${n <= rating ? 'fill-[#bffa30] text-[#bffa30]' : 'text-slate-200'}`} />
                </button>
              ))}
            </div>
            <textarea
              value={reviewText}
              onChange={e => setReviewText(e.target.value)}
              placeholder="Share details of your experience..."
              rows={4}
              className="w-full border border-black/10 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#12ccf7]"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewOrder(null)}>Cancel</Button>
            <Button onClick={submitReview} disabled={submitting} className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90">
              {submitting ? 'Submitting...' : 'Submit Review'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}