import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, X, Upload, Trash2, ArrowLeft } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import MarketplaceTagPicker from '@/components/marketplace/MarketplaceTagPicker';

const GIG_CROSS_TAG_FAMILIES = ['professional_role', 'client_experience', 'political_market', 'geography', 'constituency_expertise', 'issue_expertise', 'language_capability', 'creative_format', 'technology_function', 'technology_integration', 'engagement_model'];

const EMPTY_GIG = {
  title: '',
  category: '',
  description: '',
  marketplace_tag_slugs: [],
  packages: [
    { name: 'Basic', description: '', price: 50, delivery_days: 3, revisions: '1' },
    { name: 'Standard', description: '', price: 100, delivery_days: 5, revisions: '2' },
    { name: 'Premium', description: '', price: 200, delivery_days: 7, revisions: 'Unlimited' }
  ],
  gallery_images: [],
  faq: []
};

export default function GigCreate() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY_GIG);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [editId, setEditId] = useState(null);

  const { data: serviceCategories = [] } = useQuery({
    queryKey: ['gig-service-categories'],
    queryFn: () => base44.entities.ServiceCategory.filter({ status: 'active' }, 'sort_order', 500),
  });

  const topCategories = useMemo(
    () => serviceCategories.filter(item => item.level === 'marketplace_category' || !item.parent_slug),
    [serviceCategories]
  );
  const familiesByParent = useMemo(() => {
    const grouped = new Map();
    serviceCategories.filter(item => item.level === 'service_family' && item.parent_slug).forEach(item => {
      if (!grouped.has(item.parent_slug)) grouped.set(item.parent_slug, []);
      grouped.get(item.parent_slug).push(item);
    });
    return grouped;
  }, [serviceCategories]);

  const { data: capabilityTags = [] } = useQuery({
    queryKey: ['gig-capability-tags', form.category],
    queryFn: () => base44.entities.MarketplaceTag.filter({ status: 'active', tag_family: 'capability', service_family_slug: form.category }, 'name', 500),
    enabled: !!form.category,
  });

  const { data: crossTags = [] } = useQuery({
    queryKey: ['gig-cross-marketplace-tags'],
    queryFn: async () => {
      const groups = await Promise.all(GIG_CROSS_TAG_FAMILIES.map(tag_family =>
        base44.entities.MarketplaceTag.filter({ status: 'active', tag_family }, 'name', 500)
      ));
      return groups.flat().filter(tag => !tag.applies_to || tag.applies_to.includes('gig'));
    },
  });
  const availableGigTags = useMemo(() => [...capabilityTags, ...crossTags], [capabilityTags, crossTags]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('edit');
    if (id) {
      setEditId(id);
      (async () => {
        try {
          const g = await base44.entities.Gig.get(id);
          setForm({
            title: g.title || '',
            category: g.category || '',
            description: g.description || '',
            marketplace_tag_slugs: g.marketplace_tag_slugs || g.tags || [],
            packages: g.packages?.length ? g.packages : EMPTY_GIG.packages,
            gallery_images: g.gallery_images || [],
            faq: g.faq || []
          });
        } catch(e) { setError('Failed to load gig'); }
      })();
    }
  }, []);

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));
  const updatePkg = (i, field, value) => {
    setForm(prev => ({
      ...prev,
      packages: prev.packages.map((p, idx) => idx === i ? { ...p, [field]: value } : p)
    }));
  };
  const handleUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setUploading(true);
    try {
      const urls = [];
      for (const file of files) {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        urls.push(file_url);
      }
      update('gallery_images', [...form.gallery_images, ...urls]);
    } catch(e) { setError('Upload failed'); }
    setUploading(false);
  };

  const removeImage = (i) => update('gallery_images', form.gallery_images.filter((_, idx) => idx !== i));

  const addFaq = () => update('faq', [...form.faq, { question: '', answer: '' }]);
  const updateFaq = (i, field, value) => update('faq', form.faq.map((f, idx) => idx === i ? { ...f, [field]: value } : f));
  const removeFaq = (i) => update('faq', form.faq.filter((_, idx) => idx !== i));

  const generateSlug = (title) => {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) + '-' + Date.now().toString(36);
  };

  const save = async (status) => {
    if (!form.title || !form.category || !form.description) {
      setError('Title, category, and description are required.');
      return;
    }
    if (!form.packages.some(p => p.price > 0)) {
      setError('At least one package must have a price greater than 0.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const profiles = await base44.entities.MemberProfile.filter({ user_email: user.email }, null, 1);
      const profile = profiles[0];
      const payload = {
        ...form,
        seller_email: user.email,
        seller_name: profile?.full_name || user.full_name || user.email,
        seller_headshot: profile?.headshot || '',
        seller_title: profile?.current_title || '',
        slug: editId ? form.slug || generateSlug(form.title) : generateSlug(form.title),
        status,
        taxonomy_version: '2026.2'
      };
      if (editId) {
        await base44.entities.Gig.update(editId, payload);
      } else {
        await base44.entities.Gig.create(payload);
      }
      navigate('/GigManage');
    } catch(e) {
      setError(e.response?.data?.error || e.message || 'Failed to save gig');
    }
    setSaving(false);
  };

  return (
    <div className="min-h-screen bg-white max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <button onClick={() => navigate('/GigManage')} className="flex items-center gap-1 text-sm text-black/50 hover:text-black mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to My Gigs
      </button>

      <h1 className="text-3xl font-black uppercase tracking-tight mb-8">{editId ? 'Edit Gig' : 'Create a Gig'}</h1>
      {error && <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-6">{error}</div>}

      {/* Title */}
      <div className="mb-6">
        <label className="text-sm font-semibold mb-2 block">Gig Title *</label>
        <input
          value={form.title}
          onChange={e => update('title', e.target.value)}
          placeholder="e.g., I will design campaign social media graphics"
          maxLength={100}
          className="w-full border border-black/10 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#12ccf7]"
        />
      </div>

      {/* Category */}
      <div className="mb-6">
        <label className="text-sm font-semibold mb-2 block">Category *</label>
        <select
          value={form.category}
          onChange={e => update('category', e.target.value)}
          className="w-full border border-black/10 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#12ccf7]"
        >
          <option value="">Select a service...</option>
          {topCategories.map(parent => (
            <optgroup key={parent.slug} label={parent.name}>
              {(familiesByParent.get(parent.slug) || []).map(family => (
                <option key={family.slug} value={family.slug}>{family.name}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      {/* Description */}
      <div className="mb-6">
        <label className="text-sm font-semibold mb-2 block">Description *</label>
        <textarea
          value={form.description}
          onChange={e => update('description', e.target.value)}
          placeholder="Describe what you're offering, your process, and what the buyer can expect..."
          rows={5}
          className="w-full border border-black/10 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#12ccf7]"
        />
      </div>

      {/* Controlled taxonomy tags */}
      <div className="mb-6">
        <MarketplaceTagPicker
          label="Capabilities and expertise"
          helpText={form.category ? "Choose from GAIN Power’s controlled marketplace vocabulary. Free-form tags are no longer accepted." : "Select a service category first to see its capabilities."}
          tags={availableGigTags}
          selected={form.marketplace_tag_slugs || []}
          onChange={marketplace_tag_slugs => update('marketplace_tag_slugs', marketplace_tag_slugs)}
        />
      </div>

      {/* Gallery */}
      <div className="mb-6">
        <label className="text-sm font-semibold mb-2 block">Gallery Images</label>
        <div className="grid grid-cols-3 gap-3 mb-3">
          {form.gallery_images.map((img, i) => (
            <div key={i} className="relative aspect-video rounded-lg overflow-hidden group">
              <img src={img} alt="" className="w-full h-full object-cover" />
              <button onClick={() => removeImage(i)} className="absolute top-1 right-1 bg-black/70 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
        <label className={`flex items-center justify-center gap-2 border-2 border-dashed border-black/10 rounded-lg py-6 cursor-pointer hover:bg-black/5 ${uploading ? 'opacity-50' : ''}`}>
          <Upload className="w-4 h-4 text-black/40" />
          <span className="text-sm text-black/50">{uploading ? 'Uploading...' : 'Upload images'}</span>
          <input type="file" multiple accept="image/*" onChange={handleUpload} className="hidden" disabled={uploading} />
        </label>
      </div>

      {/* Packages */}
      <div className="mb-6">
        <label className="text-sm font-semibold mb-3 block">Packages</label>
        <div className="space-y-4">
          {form.packages.map((pkg, i) => (
            <div key={i} className="border border-black/10 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <input
                  value={pkg.name}
                  onChange={e => updatePkg(i, 'name', e.target.value)}
                  className="font-bold text-sm border-b border-transparent focus:border-[#12ccf7] focus:outline-none bg-transparent"
                />
                <div className="flex items-center gap-1">
                  <span className="text-sm text-black/40">$</span>
                  <input
                    type="number"
                    value={pkg.price}
                    onChange={e => updatePkg(i, 'price', parseFloat(e.target.value) || 0)}
                    className="w-20 text-right border border-black/10 rounded px-2 py-1 text-sm font-bold focus:outline-none"
                  />
                </div>
              </div>
              <textarea
                value={pkg.description}
                onChange={e => updatePkg(i, 'description', e.target.value)}
                placeholder="What's included in this package?"
                rows={2}
                className="w-full border border-black/10 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#12ccf7]"
              />
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="text-xs text-black/40">Delivery (days)</label>
                  <input
                    type="number"
                    value={pkg.delivery_days}
                    onChange={e => updatePkg(i, 'delivery_days', parseInt(e.target.value) || 1)}
                    className="w-full border border-black/10 rounded px-2 py-1 text-sm focus:outline-none"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-xs text-black/40">Revisions</label>
                  <input
                    value={pkg.revisions}
                    onChange={e => updatePkg(i, 'revisions', e.target.value)}
                    placeholder="e.g., 2, Unlimited"
                    className="w-full border border-black/10 rounded px-2 py-1 text-sm focus:outline-none"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-semibold">FAQ (optional)</label>
          <Button onClick={addFaq} variant="outline" size="sm"><Plus className="w-3 h-3 mr-1" /> Add</Button>
        </div>
        <div className="space-y-3">
          {form.faq.map((item, i) => (
            <div key={i} className="border border-black/10 rounded-lg p-3 space-y-2">
              <div className="flex gap-2">
                <input
                  value={item.question}
                  onChange={e => updateFaq(i, 'question', e.target.value)}
                  placeholder="Question..."
                  className="flex-1 border border-black/10 rounded px-3 py-1.5 text-sm focus:outline-none"
                />
                <Button onClick={() => removeFaq(i)} variant="ghost" size="icon"><Trash2 className="w-3 h-3 text-red-400" /></Button>
              </div>
              <textarea
                value={item.answer}
                onChange={e => updateFaq(i, 'answer', e.target.value)}
                placeholder="Answer..."
                rows={2}
                className="w-full border border-black/10 rounded px-3 py-1.5 text-sm focus:outline-none"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 sticky bottom-4 bg-white py-4 border-t">
        <Button onClick={() => save('draft')} variant="outline" className="flex-1 rounded-full" disabled={saving}>
          Save as Draft
        </Button>
        <Button onClick={() => save('published')} className="flex-1 bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full" disabled={saving}>
          {saving ? 'Saving...' : editId ? 'Update & Publish' : 'Publish Gig'}
        </Button>
      </div>
    </div>
  );
}