import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { Upload, CheckCircle2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SubmitDigitalResource() {
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: 0,
    category: "general"
  });
  const [fileUrl, setFileUrl] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const { file_url } = await base44.integrations.Core.UploadPrivateFile({ file });
    // Record server-side that the signed-in user owns this private file, so the
    // download function can later verify the resource's file_url was uploaded by
    // its creator (prevents pointing file_url at another member's private file).
    try { await base44.functions.invoke("registerPrivateUpload", { file_uri: file_url }); } catch (_) {}
    setFileUrl(file_url);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setCoverImage(file_url);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const user = await base44.auth.me();
    
    await base44.entities.DigitalResource.create({
      ...form,
      price: Number(form.price),
      file_url: fileUrl,
      cover_image: coverImage,
      creator_email: user.email,
      creator_name: user.full_name,
      status: "pending"
    });
    
    setSubmitted(true);
    setLoading(false);
  };

  if (submitted) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <div className="w-16 h-16 bg-[#bffa30] rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-8 h-8 text-black" />
        </div>
        <h2 className="text-2xl font-black uppercase tracking-tight mb-2">Thanks for sharing!</h2>
        <p className="text-black/50 text-sm leading-relaxed mb-8">
          Your digital product has been submitted for review. You'll be notified once it's approved and live in the marketplace.
        </p>
        <Link to="/DigitalMarketplace">
          <Button className="bg-black text-white rounded-full px-8">Back to Marketplace</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <Link to="/DigitalMarketplace" className="inline-flex items-center gap-1.5 text-xs text-black/40 hover:text-black mb-8 uppercase tracking-wider font-semibold">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Marketplace
      </Link>
      <h1 className="text-3xl font-black uppercase tracking-tight mb-2">Sell a Digital Resource</h1>
      <p className="text-black/50 mb-8">Share your expertise, templates, or datasets with the community.</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-semibold mb-2">Resource Title *</label>
          <input required value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full border rounded-xl px-4 py-2" />
        </div>
        
        <div>
          <label className="block text-sm font-semibold mb-2">Description *</label>
          <textarea required rows={4} value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full border rounded-xl px-4 py-2" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-2">Price (USD) *</label>
            <input required type="number" min="0" step="0.01" value={form.price} onChange={e => setForm({...form, price: e.target.value})} className="w-full border rounded-xl px-4 py-2" />
            <p className="text-xs text-black/50 mt-1">Set to 0 for a free resource.</p>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">Category *</label>
            <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full border rounded-xl px-4 py-2 bg-white">
              <option value="general">General</option>
              <option value="template">Template</option>
              <option value="software_template">Software Template</option>
              <option value="van_script">VAN Script</option>
              <option value="training_deck">Training Deck</option>
              <option value="guide">Guide / eBook</option>
              <option value="data">Data / List</option>
              <option value="toolkit">Toolkit</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">Upload Digital File *</label>
          <div className="border border-dashed rounded-xl p-4 flex items-center gap-4">
            <Upload className="w-6 h-6 text-black/50" />
            <input required type="file" onChange={handleFileUpload} accept=".pdf,.doc,.docx,.xls,.xlsx,.zip,.csv" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">Upload Cover Image</label>
          <div className="border border-dashed rounded-xl p-4 flex items-center gap-4">
            <Upload className="w-6 h-6 text-black/50" />
            <input type="file" onChange={handleImageUpload} accept="image/*" />
          </div>
        </div>

        <Button type="submit" disabled={loading || !fileUrl} className="w-full py-6 text-lg rounded-xl">
          {loading ? "Submitting..." : "Submit Resource for Approval"}
        </Button>
      </form>
    </div>
  );
}