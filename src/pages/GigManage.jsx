import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Pause, Play, Rocket, Star, Check, Upload, X } from 'lucide-react';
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

export default function GigManage() {
  const { user } = useAuth();
  const [tab, setTab] = useState('gigs');
  const [gigs, setGigs] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deliverOrder, setDeliverOrder] = useState(null);
  const [deliveryMessage, setDeliveryMessage] = useState('');
  const [deliveryFiles, setDeliveryFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState('');

  const loadAll = async () => {
    if (!user) return;
    try {
      const [g, o] = await Promise.all([
        base44.entities.Gig.filter({ seller_email: user.email }, '-created_date', 50),
        base44.entities.GigOrder.filter({ seller_email: user.email }, '-created_date', 50)
      ]);
      setGigs(g);
      setOrders(o);
    } catch(e) {}
    setLoading(false);
  };

  useEffect(() => { loadAll(); }, [user]);

  const toggleStatus = async (gig) => {
    const newStatus = gig.status === 'published' ? 'paused' : 'published';
    await base44.entities.Gig.update(gig.id, { status: newStatus });
    loadAll();
  };

  const deleteGig = async (gig) => {
    if (!confirm(`Delete "${gig.title}"?`)) return;
    await base44.entities.Gig.delete(gig.id);
    loadAll();
  };

  const boostGig = async (gig) => {
    try {
      const profiles = await base44.entities.MemberProfile.filter({ user_email: user.email }, null, 1);
      const profile = profiles[0];
      if (!profile || (profile.boost_credits || 0) < 1) {
        setMsg('You need boost credits. Buy some at My Credits.');
        setTimeout(() => setMsg(''), 4000);
        return;
      }
      await base44.entities.MemberProfile.update(profile.id, { boost_credits: profile.boost_credits - 1 });
      const until = new Date(Date.now() + 7 * 86400000).toISOString();
      await base44.entities.Gig.update(gig.id, { boosted_until: until });
      setMsg('Gig boosted for 7 days!');
      setTimeout(() => setMsg(''), 3000);
      loadAll();
    } catch(e) { setMsg('Boost failed'); }
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setUploading(true);
    try {
      const urls = [];
      for (const file of files) {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        urls.push(file_url);
      }
      setDeliveryFiles(prev => [...prev, ...urls]);
    } catch(e) {}
    setUploading(false);
  };

  const sendDelivery = async () => {
    await base44.functions.invoke('transitionGigOrder', {
      order_id: deliverOrder.id,
      action: 'deliver',
      delivery_message: deliveryMessage,
      delivery_files: deliveryFiles,
    });
    setDeliverOrder(null);
    setDeliveryMessage('');
    setDeliveryFiles([]);
    loadAll();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-black/20 border-t-black rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-black uppercase tracking-tight">My Marketplace</h1>
        <Link to="/GigCreate">
          <Button className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full"><Plus className="w-4 h-4 mr-1" /> New Gig</Button>
        </Link>
      </div>
      {msg && <div className="bg-[#bffa30]/20 text-black text-sm p-3 rounded-lg mb-4">{msg}</div>}

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b">
        <button onClick={() => setTab('gigs')} className={`px-4 py-2 text-sm font-bold uppercase tracking-wider border-b-2 transition-colors ${tab === 'gigs' ? 'border-black text-black' : 'border-transparent text-black/40'}`}>
          My Gigs ({gigs.length})
        </button>
        <button onClick={() => setTab('orders')} className={`px-4 py-2 text-sm font-bold uppercase tracking-wider border-b-2 transition-colors ${tab === 'orders' ? 'border-black text-black' : 'border-transparent text-black/40'}`}>
          Incoming Orders ({orders.length})
        </button>
      </div>

      {tab === 'gigs' && (
        <div className="space-y-3">
          {gigs.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-black/40 mb-4">You haven't created any gigs yet.</p>
              <Link to="/GigCreate"><Button className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full">Create your first gig</Button></Link>
            </div>
          ) : gigs.map(gig => {
            const isBoosted = gig.boosted_until && new Date(gig.boosted_until) > new Date();
            const minPrice = gig.packages?.length ? Math.min(...gig.packages.map(p => p.price || 0)) : 0;
            return (
              <div key={gig.id} className="border border-black/10 rounded-xl p-4 flex items-center gap-4">
                <div className="w-16 h-16 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                  {gig.gallery_images?.[0] ? <img src={gig.gallery_images[0]} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${gig.status === 'published' ? 'bg-green-100 text-green-700' : gig.status === 'paused' ? 'bg-slate-100 text-slate-600' : 'bg-amber-100 text-amber-700'}`}>
                      {gig.status}
                    </span>
                    {isBoosted && <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#bffa30] text-black flex items-center gap-0.5"><Rocket className="w-2.5 h-2.5" /> Boosted</span>}
                  </div>
                  <Link to={`/gig/${gig.slug || gig.id}`} className="font-semibold text-sm hover:text-[#144fd9] block truncate">{gig.title}</Link>
                  <div className="flex items-center gap-3 text-xs text-black/40">
                    <span>From ${minPrice}</span>
                    <span className="flex items-center gap-0.5"><Star className="w-3 h-3" /> {gig.rating_avg?.toFixed(1) || '—'}</span>
                    <span>{gig.order_count || 0} orders</span>
                    <span>{gig.view_count || 0} views</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => boostGig(gig)} title="Boost" className="p-2 hover:bg-black/5 rounded-lg"><Rocket className="w-4 h-4 text-black/40" /></button>
                  <Link to={`/GigCreate?edit=${gig.id}`}><button title="Edit" className="p-2 hover:bg-black/5 rounded-lg"><Edit className="w-4 h-4 text-black/40" /></button></Link>
                  <button onClick={() => toggleStatus(gig)} title={gig.status === 'published' ? 'Pause' : 'Publish'} className="p-2 hover:bg-black/5 rounded-lg">
                    {gig.status === 'published' ? <Pause className="w-4 h-4 text-black/40" /> : <Play className="w-4 h-4 text-green-600" />}
                  </button>
                  <button onClick={() => deleteGig(gig)} title="Delete" className="p-2 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4 text-red-400" /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-3">
          {orders.length === 0 ? (
            <p className="text-center py-16 text-black/40">No incoming orders yet.</p>
          ) : orders.map(order => (
            <div key={order.id} className="border border-black/10 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <Link to={`/gig/${order.gig_slug || order.gig_id}`} className="font-semibold text-sm hover:text-[#144fd9]">{order.gig_title}</Link>
                <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${STATUS_STYLES[order.status] || 'bg-slate-100'}`}>{order.status.replace(/_/g, ' ')}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-black/50 mb-3">
                <div><span className="text-black/30">Buyer:</span> {order.buyer_name}</div>
                <div><span className="text-black/30">Package:</span> {order.package_name}</div>
                <div><span className="text-black/30">Payout:</span> <span className="font-bold text-green-600">${order.seller_payout?.toFixed(2)}</span></div>
                <div><span className="text-black/30">Delivery:</span> {order.delivery_days} days</div>
              </div>
              {order.requirements && (
                <div className="bg-black/5 rounded-lg p-3 mb-3 text-sm">
                  <p className="text-xs font-bold text-black/40 uppercase mb-1">Requirements</p>
                  <p className="text-black/70">{order.requirements}</p>
                </div>
              )}
              {order.delivery_message && (
                <div className="bg-green-50 rounded-lg p-3 mb-3 text-sm">
                  <p className="text-xs font-bold text-green-600 uppercase mb-1">Your Delivery</p>
                  <p className="text-black/70">{order.delivery_message}</p>
                  {order.delivery_files?.length > 0 && (
                    <div className="flex gap-2 mt-2">
                      {order.delivery_files.map((f, i) => safeUrl(f) && <a key={i} href={safeUrl(f)} target="_blank" rel="noopener noreferrer" className="text-xs text-[#144fd9] underline">File {i+1}</a>)}
                    </div>
                  )}
                </div>
              )}
              {(order.status === 'in_progress' || order.status === 'revision_requested') && (
                <Button onClick={() => { setDeliverOrder(order); setDeliveryMessage(order.delivery_message || ''); setDeliveryFiles(order.delivery_files || []); }} className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full text-sm">
                  {order.status === 'revision_requested' ? 'Redeliver' : 'Deliver Work'}
                </Button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Delivery Dialog */}
      <Dialog open={!!deliverOrder} onOpenChange={(o) => !o && setDeliverOrder(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Deliver Work</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-semibold mb-2 block">Delivery Message</label>
              <textarea
                value={deliveryMessage}
                onChange={e => setDeliveryMessage(e.target.value)}
                placeholder="Describe what you're delivering..."
                rows={4}
                className="w-full border border-black/10 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#12ccf7]"
              />
            </div>
            <div>
              <label className="text-sm font-semibold mb-2 block">Attach Files</label>
              {deliveryFiles.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-2">
                  {deliveryFiles.map((f, i) => (
                    <span key={i} className="bg-black/5 px-2 py-1 rounded text-xs flex items-center gap-1">
                      <Check className="w-3 h-3 text-green-600" /> File {i+1}
                      <button onClick={() => setDeliveryFiles(prev => prev.filter((_, idx) => idx !== i))}><X className="w-3 h-3" /></button>
                    </span>
                  ))}
                </div>
              )}
              <label className={`flex items-center justify-center gap-2 border-2 border-dashed border-black/10 rounded-lg py-4 cursor-pointer hover:bg-black/5 ${uploading ? 'opacity-50' : ''}`}>
                <Upload className="w-4 h-4 text-black/40" />
                <span className="text-sm text-black/50">{uploading ? 'Uploading...' : 'Upload files'}</span>
                <input type="file" multiple onChange={handleFileUpload} className="hidden" disabled={uploading} />
              </label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeliverOrder(null)}>Cancel</Button>
            <Button onClick={sendDelivery} className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90">Send Delivery</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}