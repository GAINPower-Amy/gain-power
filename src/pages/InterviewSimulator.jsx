import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Mic, CheckCircle2, Loader2, Bot, PlayCircle, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";

const CAREER_TRACKS = {
  "organizing": {
    name: "Field & Organizing",
    roles: ["Field Organizer", "Regional Field Director", "Field Director", "Campaign Manager"],
    questions: [
      "Why do you want to organize for this specific campaign or cause?",
      "Tell me about a time you had to hit a tough metric or goal. How did you do it?",
      "How do you approach building relationships with community leaders and volunteers?",
      "Describe a time you had to manage a difficult volunteer or staff member."
    ]
  },
  "communications": {
    name: "Communications & Digital",
    roles: ["Press Assistant", "Digital Manager", "Communications Director"],
    questions: [
      "How do you measure the success of a digital or social media campaign?",
      "Describe your process for writing a press release under a tight deadline.",
      "How would you handle a sudden PR crisis breaking on social media?",
      "Can you provide an example of a successful email fundraising campaign you managed?"
    ]
  },
  "fundraising": {
    name: "Fundraising & Finance",
    roles: ["Finance Assistant", "Finance Director", "Finance Consultant"],
    questions: [
      "What is your approach to identifying and researching new major donors?",
      "How do you prepare a candidate for call time?",
      "How do you handle a donor who says 'no' or 'not right now'?",
      "Describe your experience with compliance and campaign finance reporting."
    ]
  }
};

export default function InterviewSimulator() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [selectedTrack, setSelectedTrack] = useState("organizing");
  const [selectedRole, setSelectedRole] = useState(CAREER_TRACKS["organizing"].roles[0]);
  const [selectedQuestion, setSelectedQuestion] = useState(CAREER_TRACKS["organizing"].questions[0]);
  const [customTrack, setCustomTrack] = useState("");
  const [customRole, setCustomRole] = useState("");
  const [customQuestion, setCustomQuestion] = useState("");
  const [responseText, setResponseText] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentFeedback, setCurrentFeedback] = useState(null);
  const [practiceMode, setPracticeMode] = useState("answer");
  const [askText, setAskText] = useState("");
  const [isGeneratingAsk, setIsGeneratingAsk] = useState(false);
  const [askFeedback, setAskFeedback] = useState(null);

  useEffect(() => {
    base44.auth.isAuthenticated().then(async (auth) => {
      if (!auth) {
        base44.auth.redirectToLogin();
      } else {
        const me = await base44.auth.me();
        setUser(me);
      }
    });
  }, []);

  const { data: pastSessions = [] } = useQuery({
    queryKey: ["interview-practice", user?.email],
    queryFn: () => base44.entities.InterviewPractice.filter({ user_email: user.email }, "-created_date", 20),
    enabled: !!user
  });

  const handleTrackChange = (trackKey) => {
    setSelectedTrack(trackKey);
    if (trackKey === "custom") {
      setSelectedRole("");
      setSelectedQuestion("");
    } else {
      setSelectedRole(CAREER_TRACKS[trackKey].roles[0]);
      setSelectedQuestion(CAREER_TRACKS[trackKey].questions[0]);
    }
    setResponseText("");
    setCurrentFeedback(null);
  };

  const handleGetFeedback = async () => {
    if (!responseText.trim()) {
      toast.error("Please draft a response first.");
      return;
    }
    
    const questionText = selectedTrack === "custom" ? customQuestion : selectedQuestion;
    if (selectedTrack === "custom" && !questionText.trim()) {
      toast.error("Please enter a custom question.");
      return;
    }
    
    setIsGenerating(true);
    setCurrentFeedback(null);

    try {
      const trackName = selectedTrack === "custom" ? (customTrack || "Custom") : CAREER_TRACKS[selectedTrack].name;
      const roleName = selectedTrack === "custom" ? (customRole || "Candidate") : selectedRole;

      const prompt = `You are an expert political campaign recruiter and AI career coach. The user is practicing for a "${roleName}" role in the "${trackName}" track. 
      
The interview question is: "${questionText}"

The user's drafted response is:
"${responseText}"

Evaluate their response and provide constructive feedback. Use the following markdown structure:
### Overall Score: [X/10]
### 💪 Strengths
- [Highlight what they did well]
### 📈 Areas for Improvement
- [Suggest what could be improved or expanded upon]
### 💡 Insider Tip
- [Give a specific insider tip for answering this type of question for this specific role]

Keep your tone encouraging and professional.`;

      const coachRes = await base44.functions.invoke("careerCoach", { mode: "answer_feedback", trackName, roleName, question: questionText, responseText });
      const aiResponse = coachRes?.data?.text;
      const feedback = aiResponse || "Feedback generated successfully.";
      
      setCurrentFeedback(feedback);

      // Save the practice session
      await base44.entities.InterviewPractice.create({
        user_email: user.email,
        track: trackName,
        role_title: roleName,
        question: questionText,
        response_text: responseText,
        ai_feedback: feedback
      });
      
      queryClient.invalidateQueries({ queryKey: ["interview-practice", user?.email] });
      toast.success("AI Coach has reviewed your response!");

    } catch (error) {
      console.error(error);
      toast.error("Failed to generate feedback. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateQuestions = async () => {
    setIsGeneratingAsk(true);
    setAskFeedback(null);
    try {
      const trackName = selectedTrack === "custom" ? (customTrack || "Custom") : CAREER_TRACKS[selectedTrack].name;
      const roleName = selectedTrack === "custom" ? (customRole || "Candidate") : selectedRole;
      
      const prompt = `You are an expert political campaign recruiter and AI career coach. The user is interviewing for a "${roleName}" role in the "${trackName}" track.
      
Generate 4-5 thoughtful, strategic questions that the candidate should ask the interviewer to stand out and gather important information about the role/organization. Include a brief sentence on WHY each question is good to ask. Use markdown format.`;

      const coachRes = await base44.functions.invoke("careerCoach", { mode: "generate_questions", trackName, roleName });
      const aiResponse = coachRes?.data?.text;
      setAskFeedback(aiResponse);
    } catch (error) {
      console.error(error);
      toast.error("Failed to generate questions. Please try again.");
    } finally {
      setIsGeneratingAsk(false);
    }
  };

  const handleGetAskFeedback = async () => {
    if (!askText.trim()) return;
    setIsGeneratingAsk(true);
    setAskFeedback(null);
    try {
      const trackName = selectedTrack === "custom" ? (customTrack || "Custom") : CAREER_TRACKS[selectedTrack].name;
      const roleName = selectedTrack === "custom" ? (customRole || "Candidate") : selectedRole;
      
      const prompt = `You are an expert political campaign recruiter and AI career coach. The user is interviewing for a "${roleName}" role in the "${trackName}" track.
      
The candidate plans to ask the interviewer these questions:
"${askText}"

Evaluate their questions and provide constructive feedback. Use the following markdown structure:
### Overall Score: [X/10]
### 💪 Strengths
- [Highlight which questions are strong and why]
### 📈 Areas for Improvement
- [Suggest improvements or rephrasing for any weak ones, point out red flags]
### 💡 Insider Tip
- [Give a specific tip on asking questions for this role]

Keep your tone encouraging and professional.`;

      const coachRes = await base44.functions.invoke("careerCoach", { mode: "ask_feedback", trackName, roleName, askText });
      const aiResponse = coachRes?.data?.text;
      setAskFeedback(aiResponse);
    } catch (error) {
      console.error(error);
      toast.error("Failed to get feedback. Please try again.");
    } finally {
      setIsGeneratingAsk(false);
    }
  };

  const loadPastSession = (session) => {
    // Attempt to match track
    const trackEntry = Object.entries(CAREER_TRACKS).find(([_, t]) => t.name === session.track);
    if (trackEntry) {
      setSelectedTrack(trackEntry[0]);
      setSelectedRole(session.role_title);
      setSelectedQuestion(session.question);
    } else {
      setSelectedTrack("custom");
      setCustomTrack(session.track);
      setCustomRole(session.role_title);
      setCustomQuestion(session.question);
    }
    setResponseText(session.response_text);
    setCurrentFeedback(session.ai_feedback);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!user) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#12ccf7]/10 text-[#12ccf7] mb-6">
          <Mic className="w-8 h-8" />
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-black mb-6 tracking-tight">Interview Simulator</h1>
        <p className="text-lg text-black/60 leading-relaxed">
          Practice common interview questions for your career path and get instant, tailored feedback from our AI Career Coach.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Practice Area */}
        <div className="lg:col-span-2 space-y-6">
          {/* Modes */}
          <div className="flex items-center gap-4 border-b border-black/10 pb-4">
            <button 
              onClick={() => setPracticeMode("answer")}
              className={`font-bold pb-2 border-b-2 transition-colors ${practiceMode === "answer" ? "border-[#144fd9] text-[#144fd9]" : "border-transparent text-black/50 hover:text-black"}`}
            >
              Answering Questions
            </button>
            <button 
              onClick={() => setPracticeMode("ask")}
              className={`font-bold pb-2 border-b-2 transition-colors ${practiceMode === "ask" ? "border-[#144fd9] text-[#144fd9]" : "border-transparent text-black/50 hover:text-black"}`}
            >
              Asking Questions
            </button>
          </div>

          {/* Settings */}
          <div className="bg-white border border-black/10 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <label className="text-xs font-bold text-black/60 uppercase tracking-wider mb-1 block">Career Track</label>
              <Select value={selectedTrack} onValueChange={handleTrackChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(CAREER_TRACKS).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v.name}</SelectItem>
                  ))}
                  <SelectItem value="custom">Other / Custom</SelectItem>
                </SelectContent>
              </Select>
              {selectedTrack === "custom" && (
                <Input 
                  value={customTrack}
                  onChange={e => setCustomTrack(e.target.value)}
                  placeholder="e.g. Data & Analytics"
                  className="mt-2 bg-black/[0.02]"
                />
              )}
            </div>
            <div className="flex-1">
              <label className="text-xs font-bold text-black/60 uppercase tracking-wider mb-1 block">Target Role</label>
              {selectedTrack === "custom" ? (
                <Input 
                  value={customRole}
                  onChange={e => setCustomRole(e.target.value)}
                  placeholder="e.g. Data Director"
                  className="bg-black/[0.02]"
                />
              ) : (
                <Select value={selectedRole} onValueChange={setSelectedRole}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CAREER_TRACKS[selectedTrack].roles.map(r => (
                      <SelectItem key={r} value={r}>{r}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          </div>

          {practiceMode === "answer" ? (
            <>
              {/* Question Selection */}
              {selectedTrack === "custom" ? (
                <div className="bg-white border border-black/10 rounded-2xl p-6 shadow-sm">
                  <label className="text-xs font-bold text-black/60 uppercase tracking-wider mb-3 block">Custom Question</label>
                  <Input 
                    value={customQuestion}
                    onChange={e => setCustomQuestion(e.target.value)}
                    placeholder="Type the interview question you want to practice..."
                    className="bg-black/[0.02]"
                  />
                </div>
              ) : (
                <div className="bg-white border border-black/10 rounded-2xl p-6 shadow-sm">
                  <label className="text-xs font-bold text-black/60 uppercase tracking-wider mb-3 block">Select a Question to Practice</label>
                  <div className="space-y-2">
                    {CAREER_TRACKS[selectedTrack].questions.map((q, i) => (
                      <button
                      key={i}
                      onClick={() => {
                        setSelectedQuestion(q);
                        setResponseText("");
                        setCurrentFeedback(null);
                      }}
                      className={`w-full text-left px-4 py-3 rounded-xl border transition-all flex items-start gap-3 ${
                        selectedQuestion === q 
                          ? "bg-[#144fd9]/5 border-[#144fd9] text-[#144fd9]" 
                          : "bg-white border-black/10 text-black/70 hover:border-black/30"
                      }`}
                    >
                      <PlayCircle className={`w-5 h-5 shrink-0 mt-0.5 ${selectedQuestion === q ? "text-[#144fd9]" : "text-black/30"}`} />
                      <span className="font-medium text-sm leading-relaxed">{q}</span>
                    </button>
                  ))}
                </div>
              </div>
              )}

              {/* Draft Response */}
              <div className="bg-white border border-[#144fd9]/20 rounded-2xl p-6 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-[#144fd9]"></div>
                <h3 className="font-bold text-lg mb-4 text-black">Draft Your Response</h3>
                <Textarea 
                  value={responseText}
                  onChange={(e) => setResponseText(e.target.value)}
                  placeholder="Type your response here... (Imagine you are answering this aloud in an interview)"
                  className="min-h-[160px] text-base resize-y bg-black/[0.02] border-black/10 focus-visible:ring-[#144fd9]"
                />
                <div className="mt-4 flex justify-end">
                  <Button 
                    onClick={handleGetFeedback} 
                    disabled={isGenerating || !responseText.trim()}
                    className="bg-[#144fd9] text-white hover:bg-[#144fd9]/90 px-6"
                  >
                    {isGenerating ? (
                      <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analyzing...</>
                    ) : (
                      <><Bot className="w-4 h-4 mr-2" /> Get AI Feedback</>
                    )}
                  </Button>
                </div>
              </div>

              {/* Feedback Display */}
              {currentFeedback && (
                <div className="bg-[#12ccf7]/5 border border-[#12ccf7]/20 rounded-2xl p-6 shadow-sm">
                  <div className="flex items-center gap-2 mb-4">
                    <Bot className="w-6 h-6 text-[#12ccf7]" />
                    <h3 className="font-bold text-lg text-black">AI Coach Feedback</h3>
                  </div>
                  <div className="prose prose-sm max-w-none text-black/80 prose-headings:text-black prose-a:text-[#144fd9]">
                    <ReactMarkdown>{currentFeedback}</ReactMarkdown>
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              {/* Draft Questions to Ask */}
              <div className="bg-white border border-[#12ccf7]/20 rounded-2xl p-6 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-[#12ccf7]"></div>
                <h3 className="font-bold text-lg mb-2 text-black">Questions for the Interviewer</h3>
                <p className="text-sm text-black/60 mb-4">
                  Always come prepared with thoughtful questions to ask the interviewer. Draft your questions below to get feedback, or ask the AI Coach to suggest some tailored to the role.
                </p>
                <Textarea 
                  value={askText}
                  onChange={(e) => setAskText(e.target.value)}
                  placeholder="Type the questions you want to ask..."
                  className="min-h-[160px] text-base resize-y bg-black/[0.02] border-black/10 focus-visible:ring-[#12ccf7]"
                />
                <div className="mt-4 flex flex-wrap justify-end gap-3">
                  <Button 
                    onClick={handleGenerateQuestions} 
                    variant="outline"
                    disabled={isGeneratingAsk}
                    className="border-[#12ccf7] text-[#12ccf7] hover:bg-[#12ccf7]/10 bg-white"
                  >
                    {isGeneratingAsk && !askText.trim() ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Bot className="w-4 h-4 mr-2" />}
                    Suggest Questions to Ask
                  </Button>
                  <Button 
                    onClick={handleGetAskFeedback} 
                    disabled={isGeneratingAsk || !askText.trim()}
                    className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 px-6"
                  >
                    {isGeneratingAsk && askText.trim() ? (
                      <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analyzing...</>
                    ) : (
                      <><CheckCircle2 className="w-4 h-4 mr-2" /> Get Feedback on My Questions</>
                    )}
                  </Button>
                </div>
              </div>

              {/* Feedback Display */}
              {askFeedback && (
                <div className="bg-[#12ccf7]/5 border border-[#12ccf7]/20 rounded-2xl p-6 shadow-sm">
                  <div className="flex items-center gap-2 mb-4">
                    <Bot className="w-6 h-6 text-[#12ccf7]" />
                    <h3 className="font-bold text-lg text-black">AI Coach Feedback</h3>
                  </div>
                  <div className="prose prose-sm max-w-none text-black/80 prose-headings:text-black prose-a:text-[#144fd9]">
                    <ReactMarkdown>{askFeedback}</ReactMarkdown>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Sidebar: Past Sessions */}
        <div className="lg:col-span-1">
          <div className="bg-black/5 rounded-3xl p-6 sticky top-24">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
              <History className="w-5 h-5 text-black/50" /> Past Practice
            </h3>
            
            {pastSessions.length === 0 ? (
              <p className="text-sm text-black/50 text-center py-8">
                Your past interview practice sessions will appear here.
              </p>
            ) : (
              <div className="space-y-4">
                {pastSessions.map(session => (
                  <button 
                    key={session.id}
                    onClick={() => loadPastSession(session)}
                    className="w-full text-left bg-white p-4 rounded-xl border border-black/5 hover:border-[#144fd9] hover:shadow-sm transition-all group"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-black/5 px-2 py-1 rounded text-black/60">
                        {session.role_title}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-black line-clamp-2 mb-2 group-hover:text-[#144fd9] transition-colors">
                      {session.question}
                    </p>
                    <p className="text-xs text-black/40 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Feedback Received
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}