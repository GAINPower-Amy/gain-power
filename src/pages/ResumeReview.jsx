import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { FileText, Upload, Sparkles, AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import PageMeta from "@/components/shared/PageMeta";

export default function ResumeReview() {
  const [user, setUser] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin();
      setUser(await base44.auth.me());
    })();
  }, []);

  const { data: memberProfile } = useQuery({
    queryKey: ["memberProfile", user?.email],
    queryFn: async () => {
      const mine = await base44.functions.invoke('getMyMemberProfile', {});
      const r = (mine?.data || mine)?.profile ? [(mine?.data || mine).profile] : [];
      return r[0] || null;
    },
    enabled: !!user,
  });

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!memberProfile) {
        toast.error("Please complete your profile to use this feature.");
        return;
    }

    setUploading(true);
    setFeedback("");
    
    try {
      // 1. Store the resume privately. The backend creates a short-lived
      // signed URL only for the duration of the analysis.
      const uploadRes = await base44.integrations.Core.UploadPrivateFile({ file });
      if (!uploadRes || !uploadRes.file_uri) throw new Error("Upload failed");

      // 2. Record ownership in the private-file ledger so the analysis
      // function is authorized to mint a signed URL for this upload.
      await base44.functions.invoke("registerPrivateUpload", { file_uri: uploadRes.file_uri });

      // 3. Call our analysis function
      setUploading(false);
      setAnalyzing(true);
      
      const analysisRes = await base44.functions.invoke("analyzeResumeFeedback", {
          file_uri: uploadRes.file_uri,
          goals: memberProfile.career_goals || [],
          interests: memberProfile.interests || []
      });

      if (analysisRes.data && analysisRes.data.feedback) {
          setFeedback(analysisRes.data.feedback);
      } else if (analysisRes.data && analysisRes.data.error) {
          throw new Error(analysisRes.data.error);
      } else {
          throw new Error("Failed to analyze resume");
      }
      
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Something went wrong.");
    } finally {
      setUploading(false);
      setAnalyzing(false);
    }
  };

  if (!user) return <div className="flex items-center justify-center min-h-[50vh]"><Loader2 className="w-6 h-6 border-black border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <PageMeta title="AI Resume Review" />
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-blue-50 text-[#144fd9] rounded-xl flex items-center justify-center">
          <Sparkles className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">AI Resume Review</h1>
          <p className="text-black/60">Get actionable feedback on your resume based on your career goals.</p>
        </div>
      </div>

      {!memberProfile?.career_goals?.length && !memberProfile?.interests?.length && (
          <div className="mb-8 p-4 bg-orange-50 text-orange-800 border border-orange-200 rounded-xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                  <p className="font-semibold text-sm">We need to know your goals!</p>
                  <p className="text-sm mt-1">To get the best feedback, please make sure your career goals and interests are updated in your profile.</p>
                  <Link to="/UserDashboard" className="text-orange-900 underline font-semibold text-sm inline-block mt-2">Go to Dashboard</Link>
              </div>
          </div>
      )}

      <div className="bg-white border border-black/10 rounded-2xl p-8 mb-8 text-center shadow-sm">
        <FileText className="w-12 h-12 text-black/20 mx-auto mb-4" />
        <h2 className="text-lg font-bold mb-2">Upload Your Resume</h2>
        <p className="text-sm text-black/50 mb-6 max-w-md mx-auto">Upload your current resume (PDF or DOCX). Our AI will analyze it against your saved career interests and goals.</p>
        
        <label className={`inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm transition-all ${uploading || analyzing ? 'bg-black/5 text-black/40 cursor-not-allowed' : 'bg-[#144fd9] text-white hover:bg-[#144fd9]/90 cursor-pointer shadow-sm'}`}>
          {uploading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</>
          ) : analyzing ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing Resume...</>
          ) : (
              <><Upload className="w-4 h-4" /> Select File</>
          )}
          <input 
            type="file" 
            accept=".pdf,.doc,.docx" 
            className="hidden" 
            onChange={handleFileUpload} 
            disabled={uploading || analyzing} 
          />
        </label>
      </div>

      {feedback && (
        <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-6 lg:p-8">
            <h3 className="text-xl font-bold text-blue-900 mb-6 flex items-center gap-2">
                <Sparkles className="w-5 h-5" /> Resume Feedback
            </h3>
            <div className="prose prose-sm md:prose-base max-w-none text-blue-900/80 prose-headings:text-blue-900 prose-a:text-[#144fd9] prose-strong:text-blue-900">
                <ReactMarkdown>{feedback}</ReactMarkdown>
            </div>
        </div>
      )}
    </div>
  );
}