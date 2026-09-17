import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BadgeCheck, CalendarDays, Wallet } from "lucide-react";

export default function StandardSolicitations() {
  const { data: rfps = [], isLoading } = useQuery({
    queryKey: ["standard-solicitation-catalog"],
    queryFn: () => base44.entities.RFP.filter({ status: "active" }, "-created_date", 60),
  });

  const standard = rfps.filter((rfp) => rfp.standard_solicitation_name);

  return (
    <div>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <p className="text-xs font-bold uppercase tracking-wider text-black/40">GAIN standards</p>
        <h1 className="text-3xl sm:text-4xl font-black mt-2">Open standard solicitations</h1>
        <p className="text-black/60 mt-3 max-w-3xl">
          Solicitations posted from a GAIN standard use the same scope, questions and scoring rubric every time.
          That means your standing answers come pre-filled, and you can see exactly how you'll be judged before
          you respond.
        </p>

        <div className="mt-6">
          <Button asChild variant="outline">
            <Link to="/VendorAnswers">Keep your answers current</Link>
          </Button>
        </div>

        {isLoading && (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-4 border-black/20 border-t-black rounded-full animate-spin" />
          </div>
        )}

        {!isLoading && standard.length === 0 && (
          <Card className="mt-10">
            <CardContent className="py-12 text-center">
              <p className="font-semibold">No standard solicitations are open right now.</p>
              <p className="text-sm text-black/60 mt-2 max-w-xl mx-auto">
                Organizations post them from a GAIN standard, so each one comes with a published rubric and the
                common question set. Check back, or post your own.
              </p>
              <Button asChild className="mt-5">
                <Link to="/RFPCreate">Post a standard solicitation</Link>
              </Button>
            </CardContent>
          </Card>
        )}

        <div className="grid md:grid-cols-2 gap-5 mt-10">
          {standard.map((rfp) => (
            <Card key={rfp.id} className="h-full">
              <CardContent className="pt-6 flex flex-col h-full">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge className="bg-[#12ccf7] text-black hover:bg-[#12ccf7] gap-1">
                    <BadgeCheck className="w-3 h-3" />
                    {rfp.standard_solicitation_name}
                  </Badge>
                  {rfp.rubric_criteria?.length > 0 && (
                    <Badge variant="outline">{rfp.rubric_criteria.length} scored criteria</Badge>
                  )}
                </div>
                <h2 className="text-lg font-bold mt-3">{rfp.title}</h2>
                {rfp.organization_name && <p className="text-sm text-black/60">{rfp.organization_name}</p>}
                <p className="text-sm text-black/70 mt-3 line-clamp-3">{rfp.description}</p>

                <div className="flex flex-wrap gap-4 text-xs text-black/60 mt-4">
                  {rfp.deadline && (
                    <span className="flex items-center gap-1">
                      <CalendarDays className="w-3.5 h-3.5" />
                      Due {new Date(rfp.deadline).toLocaleDateString()}
                    </span>
                  )}
                  {rfp.budget_range && (
                    <span className="flex items-center gap-1">
                      <Wallet className="w-3.5 h-3.5" />
                      {rfp.budget_range}
                    </span>
                  )}
                </div>

                <div className="mt-auto pt-5">
                  <Button asChild className="w-full">
                    <Link to={`/RFPDetail?id=${rfp.id}`}>View &amp; respond</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}