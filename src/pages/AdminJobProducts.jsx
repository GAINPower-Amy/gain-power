import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Plus, Edit2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function AdminJobProducts() {
  const [user, setUser] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: "", description: "", price: 0, duration_days: 30, features: "" });

  const { data: products = [], refetch, isLoading } = useQuery({
    queryKey: ["job-products"],
    queryFn: async () => {
      const me = await base44.auth.me();
      if (me?.role !== "admin") throw new Error("Admin only");
      setUser(me);
      return base44.entities.JobProduct.list("-created_date", 100);
    }
  });

  const handleSave = async () => {
    if (!form.title || !form.price || !form.duration_days) return toast.error("Fill all fields");
    const features = form.features.split("\n").filter(f => f.trim());
    
    if (editing) {
      await base44.entities.JobProduct.update(editing, { ...form, features });
      setEditing(null);
    } else {
      await base44.entities.JobProduct.create({ ...form, features, is_active: true });
    }
    
    setForm({ title: "", description: "", price: 0, duration_days: 30, features: "" });
    refetch();
    toast.success("Saved!");
  };

  const handleDelete = async (id) => {
    if (confirm("Delete this product?")) {
      await base44.entities.JobProduct.delete(id);
      refetch();
      toast.success("Deleted");
    }
  };

  if (!user || user.role !== "admin") return <div className="p-4 text-center text-black/50">Admin access required</div>;
  if (isLoading) return <div className="p-4 text-center">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Job Products</h1>
        <Button onClick={() => { setEditing(null); setForm({ title: "", description: "", price: 0, duration_days: 30, features: "" }); }}>
          <Plus className="w-4 h-4 mr-1" /> New Product
        </Button>
      </div>

      {/* Form */}
      <div className="bg-white border rounded-lg p-6 mb-8">
        <div className="grid grid-cols-2 gap-4 mb-4">
          <Input placeholder="Title" value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
          <Input type="number" placeholder="Price (USD)" value={form.price} onChange={e => setForm({...form, price: parseFloat(e.target.value)})} />
        </div>
        <Input placeholder="Description" value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="mb-4" />
        <Input type="number" placeholder="Duration (days)" value={form.duration_days} onChange={e => setForm({...form, duration_days: parseInt(e.target.value)})} className="mb-4" />
        <textarea placeholder="Features (one per line)" value={form.features} onChange={e => setForm({...form, features: e.target.value})} className="w-full border rounded px-3 py-2 text-sm mb-4" rows={4} />
        <div className="flex gap-2">
          <Button onClick={handleSave}>{editing ? "Update" : "Create"}</Button>
          {editing && <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>}
        </div>
      </div>

      {/* List */}
      <div className="space-y-3">
        {products.map(p => (
          <div key={p.id} className="border rounded-lg p-4 flex items-center justify-between">
            <div>
              <h3 className="font-semibold">{p.title}</h3>
              <p className="text-sm text-black/50">${p.price} • {p.duration_days} days</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => { setEditing(p.id); setForm(p); }}>
                <Edit2 className="w-4 h-4" />
              </Button>
              <Button size="sm" variant="destructive" onClick={() => handleDelete(p.id)}>
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}