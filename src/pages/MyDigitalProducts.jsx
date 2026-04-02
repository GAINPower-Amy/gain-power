import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Users, DollarSign, Download, Package } from "lucide-react";

export default function MyDigitalProducts() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: myResources = [] } = useQuery({
    queryKey: ["my_resources", user?.email],
    queryFn: () => base44.entities.DigitalResource.filter({ creator_email: user.email }, "-created_date", 100),
    enabled: !!user
  });

  const { data: sales = [] } = useQuery({
    queryKey: ["my_sales", user?.email],
    queryFn: () => base44.entities.DigitalResourcePurchase.filter({ creator_email: user.email, status: "completed" }, "-created_date", 500),
    enabled: !!user
  });

  const totalEarned = sales.reduce((acc, sale) => acc + (sale.amount_paid || 0), 0);

  if (!user) return null;

  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-black uppercase tracking-tight mb-8">My Digital Products</h1>
        
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white p-6 rounded-2xl border shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-black/50 font-bold uppercase tracking-wider">Products</p>
              <p className="text-3xl font-black">{myResources.length}</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl border shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-black/50 font-bold uppercase tracking-wider">Total Earned</p>
              <p className="text-3xl font-black">${totalEarned.toFixed(2)}</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl border shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-black/50 font-bold uppercase tracking-wider">Total Buyers</p>
              <p className="text-3xl font-black">{sales.length}</p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <h2 className="text-xl font-bold mb-4">My Products</h2>
            <div className="space-y-4">
              {myResources.map(r => (
                <div key={r.id} className="bg-white border rounded-xl p-4 flex justify-between items-center">
                  <div>
                    <Link to={`/DigitalResourceDetail?id=${r.id}`} className="font-bold hover:underline">{r.title}</Link>
                    <div className="text-sm text-black/50 mt-1">
                      ${r.price} • Status: <span className="uppercase font-semibold">{r.status}</span>
                    </div>
                  </div>
                  <Link to={`/DigitalResourceDetail?id=${r.id}`} className="text-[#144fd9] hover:underline text-sm font-medium">View</Link>
                </div>
              ))}
              {myResources.length === 0 && <p className="text-black/50">You haven't posted any products yet.</p>}
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-4">Recent Sales & Buyers</h2>
            <p className="text-sm text-black/50 mb-4">Connect with people who purchased your resources.</p>
            <div className="bg-white border rounded-xl overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b">
                  <tr>
                    <th className="p-3 font-semibold text-black/60">Buyer</th>
                    <th className="p-3 font-semibold text-black/60">Resource</th>
                    <th className="p-3 font-semibold text-black/60">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {sales.map(s => (
                    <tr key={s.id}>
                      <td className="p-3">
                        <div className="font-medium">{s.buyer_name}</div>
                        <div className="text-xs text-black/50">{s.buyer_email}</div>
                      </td>
                      <td className="p-3 text-black/70">{s.resource_title}</td>
                      <td className="p-3 font-medium">${s.amount_paid}</td>
                    </tr>
                  ))}
                  {sales.length === 0 && (
                    <tr><td colSpan="3" className="p-6 text-center text-black/50">No sales yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}