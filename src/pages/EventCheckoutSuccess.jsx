import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Ticket, ArrowRight, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function EventCheckoutSuccess() {
  const urlParams = new URLSearchParams(window.location.search);
  const eventId = urlParams.get("event_id");

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-xl max-w-md w-full p-8 text-center border border-black/10">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-10 h-10 text-green-600" />
        </div>
        
        <h1 className="text-3xl font-bold mb-3">You're Going!</h1>
        <p className="text-black/60 mb-8 leading-relaxed">
          Your ticket purchase was successful. We've sent a confirmation email with your ticket details and QR code.
        </p>

        <div className="space-y-3">
          <Link to={`/EventDetail?id=${eventId}`} className="block">
            <Button className="w-full h-12 bg-black text-white hover:bg-black/90 rounded-xl font-bold">
              <Calendar className="w-4 h-4 mr-2" /> Back to Event
            </Button>
          </Link>
          <Link to="/MyTickets" className="block">
            <Button variant="outline" className="w-full h-12 rounded-xl font-bold border-black/20">
              <Ticket className="w-4 h-4 mr-2" /> View My Tickets
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}