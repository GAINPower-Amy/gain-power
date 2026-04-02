import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { CheckCircle2, XCircle, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminDigitalResources() {
  const { data: resources = [], refetch } = useQuery({
    queryKey: ["admin_resources"],
    queryFn: () => base44.entities.DigitalResource.list("-created_date", 200),
  });

  const handleUpdateStatus = async (id, status) => {
    await base44.entities.DigitalResource.update(id, { status });
    refetch();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-black uppercase tracking-tight mb-8">Admin: Digital Resources</h1>
      
      <div className="bg-white border rounded-2xl overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="p-4 font-semibold text-black/60">Resource</th>
              <th className="p-4 font-semibold text-black/60">Creator</th>
              <th className="p-4 font-semibold text-black/60">Price</th>
              <th className="p-4 font-semibold text-black/60">Status</th>
              <th className="p-4 font-semibold text-black/60">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {resources.map(r => (
              <tr key={r.id}>
                <td className="p-4">
                  <Link to={`/DigitalResourceDetail?id=${r.id}`} className="font-bold text-[#144fd9] hover:underline">
                    {r.title}
                  </Link>
                  <p className="text-xs text-black/50 mt-1">{r.category}</p>
                </td>
                <td className="p-4">{r.creator_name}<br/><span className="text-xs text-black/50">{r.creator_email}</span></td>
                <td className="p-4">${r.price}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                    r.status === 'approved' ? 'bg-green-100 text-green-700' :
                    r.status === 'rejected' ? 'bg-red-100 text-red-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>
                    {r.status}
                  </span>
                </td>
                <td className="p-4 flex items-center gap-2">
                  {r.status === 'pending' && (
                    <>
                      <Button size="sm" onClick={() => handleUpdateStatus(r.id, 'approved')} className="bg-green-600 hover:bg-green-700"><CheckCircle2 className="w-4 h-4 mr-1"/> Approve</Button>
                      <Button size="sm" variant="destructive" onClick={() => handleUpdateStatus(r.id, 'rejected')}><XCircle className="w-4 h-4 mr-1"/> Reject</Button>
                    </>
                  )}
                  {r.status === 'approved' && (
                    <Button size="sm" variant="outline" onClick={() => handleUpdateStatus(r.id, 'rejected')}>Revoke</Button>
                  )}
                  {r.status === 'rejected' && (
                    <Button size="sm" variant="outline" onClick={() => handleUpdateStatus(r.id, 'approved')}>Re-approve</Button>
                  )}
                </td>
              </tr>
            ))}
            {resources.length === 0 && (
              <tr><td colSpan="5" className="p-8 text-center text-black/50">No resources found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}