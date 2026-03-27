import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar, Clock, Link2, Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function InterviewScheduler() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [selectedApp, setSelectedApp] = useState(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [meetingLink, setMeetingLink] = useState("");
  const [meetingType, setMeetingType] = useState("google_meet");
  const [notes, setNotes] = useState("");
  const [orgs, setOrgs] = useState([]);
  const [selectedOrg, setSelectedOrg] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadOrgs();
  }, []);

  const loadOrgs = async () => {
    const me = await base44.auth.me();
    const memberships = await base44.entities.OrgMembership.filter({ user_email: me.email });
    const orgIds = memberships.map(m => m.org_id);
    const orgsData = await base44.asServiceRole.entities.Organization.filter({
      id: { $in: orgIds }
    });
    setOrgs(orgsData);
    if (orgsData.length > 0) setSelectedOrg(orgsData[0].id);
  };

  useEffect(() => {
    if (selectedOrg) loadApplications();
  }, [selectedOrg]);

  const loadApplications = async () => {
    const apps = await base44.entities.JobApplication.filter({ 
      org_id: selectedOrg,
      status: { $nin: ["rejected", "hired"] }
    });
    setApplications(apps);
  };

  const generateMeetingLink = () => {
    if (meetingType === "google_meet") {
      const randomId = Math.random().toString(36).substring(7);
      setMeetingLink(`https://meet.google.com/${randomId}`);
    } else if (meetingType === "zoom") {
      const randomId = Math.random().toString(36).substring(7);
      setMeetingLink(`https://zoom.us/j/${Math.floor(Math.random() * 1000000000)}`);
    }
  };

  const handleSchedule = async () => {
    if (!selectedApp || !date || !time) {
      alert("Please select a candidate, date, and time");
      return;
    }

    setLoading(true);
    const scheduledDateTime = new Date(`${date}T${time}:00`).toISOString();

    const interview = await base44.entities.Interview.create({
      job_id: selectedApp.job_id,
      org_id: selectedOrg,
      job_application_id: selectedApp.id,
      candidate_name: selectedApp.candidate_name,
      candidate_email: selectedApp.candidate_email,
      scheduled_date: scheduledDateTime,
      meeting_link: meetingLink,
      meeting_type: meetingType,
      notes,
      status: "scheduled",
      email_sent: false,
    });

    // Update JobApplication status to interviewing
    await base44.entities.JobApplication.update(selectedApp.id, { status: "interviewing" });

    // Send email via automation
    await base44.functions.invoke("sendInterviewEmail", {
      event: { type: "create", entity_name: "Interview" },
      data: interview
    });

    setLoading(false);
    alert("Interview scheduled and email sent!");
    navigate("/JobApplications");
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-1">Schedule Interview</h1>
        <p className="text-black/50 text-sm">Select a candidate and create an interview</p>
      </div>

      {orgs.length > 1 && (
        <div className="mb-6">
          <label className="text-xs font-semibold text-black/60 uppercase block mb-2">Organization</label>
          <select
            value={selectedOrg || ""}
            onChange={(e) => setSelectedOrg(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 text-sm"
          >
            {orgs.map(org => (
              <option key={org.id} value={org.id}>{org.org_name}</option>
            ))}
          </select>
        </div>
      )}

      <div className="space-y-6 bg-white border rounded-xl p-6">
        {/* Candidate Selection */}
        <div>
          <label className="text-sm font-semibold mb-2 block">Select Candidate</label>
          <select
            value={selectedApp?.id || ""}
            onChange={(e) => setSelectedApp(applications.find(a => a.id === e.target.value))}
            className="w-full border rounded-lg px-3 py-2 text-sm"
          >
            <option value="">Choose a candidate...</option>
            {applications.map(app => (
              <option key={app.id} value={app.id}>
                {app.candidate_name} - {app.job_title}
              </option>
            ))}
          </select>
        </div>

        {selectedApp && (
          <>
            {/* Candidate Info */}
            <div className="bg-slate-50 rounded-lg p-4">
              <p className="text-xs text-black/50 mb-1">Candidate Email</p>
              <p className="font-semibold text-sm">{selectedApp.candidate_email}</p>
            </div>

            {/* Meeting Type */}
            <div>
              <label className="text-sm font-semibold mb-2 block">Meeting Type</label>
              <div className="flex gap-2">
                {["google_meet", "zoom", "phone", "in_person"].map(type => (
                  <button
                    key={type}
                    onClick={() => setMeetingType(type)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                      meetingType === type
                        ? "bg-black text-white"
                        : "bg-black/5 text-black hover:bg-black/10"
                    }`}
                  >
                    {type === "google_meet" ? "Google Meet" : type === "in_person" ? "In-Person" : type.charAt(0).toUpperCase() + type.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold mb-2 block flex items-center gap-1">
                  <Calendar className="w-4 h-4" /> Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-sm font-semibold mb-2 block flex items-center gap-1">
                  <Clock className="w-4 h-4" /> Time
                </label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>

            {/* Meeting Link */}
            {meetingType !== "phone" && meetingType !== "in_person" && (
              <div>
                <label className="text-sm font-semibold mb-2 block flex items-center gap-1">
                  <Link2 className="w-4 h-4" /> Meeting Link
                </label>
                <div className="flex gap-2">
                  <Input
                    value={meetingLink}
                    onChange={(e) => setMeetingLink(e.target.value)}
                    placeholder="Auto-generated or paste link"
                    className="text-sm"
                  />
                  <Button onClick={generateMeetingLink} variant="outline" className="shrink-0">
                    Generate
                  </Button>
                </div>
              </div>
            )}

            {/* Notes */}
            <div>
              <label className="text-sm font-semibold mb-2 block">Notes (optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Interview preparation notes..."
                rows={3}
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>

            {/* Schedule Button */}
            <Button
              onClick={handleSchedule}
              disabled={loading}
              className="w-full bg-black text-white hover:bg-black/90 gap-2 py-3"
            >
              <Mail className="w-4 h-4" />
              {loading ? "Scheduling..." : "Schedule & Send Email"}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}