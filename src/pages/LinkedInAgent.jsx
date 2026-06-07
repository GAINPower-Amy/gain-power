import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import MessageBubble from "@/components/shared/MessageBubble";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, Loader2, Linkedin, MessageCircle } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

export default function LinkedInAgent() {
    const { user } = useAuth();
    const [conversation, setConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [inputValue, setInputValue] = useState("");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        const initChat = async () => {
            try {
                // Try to find existing conversation
                const existingConversations = await base44.agents.listConversations({
                    agent_name: "linkedin_poster"
                });
                
                let conv = null;
                if (existingConversations.length > 0) {
                    conv = existingConversations[0];
                } else {
                    conv = await base44.agents.createConversation({
                        agent_name: "linkedin_poster",
                        metadata: { name: "LinkedIn Auto-Poster" }
                    });
                }
                
                setConversation(conv);
                
                // Get initial messages
                const fullConv = await base44.agents.getConversation(conv.id);
                setMessages(fullConv.messages || []);
                setLoading(false);
                
                // Subscribe to updates
                const unsubscribe = base44.agents.subscribeToConversation(conv.id, (data) => {
                    setMessages(data.messages);
                });
                
                return () => unsubscribe();
            } catch (error) {
                console.error("Failed to initialize chat", error);
                setLoading(false);
            }
        };
        
        initChat();
    }, []);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!inputValue.trim() || !conversation) return;
        
        const messageText = inputValue.trim();
        setInputValue("");
        setSending(true);
        
        // Optimistically add user message
        setMessages(prev => [...prev, { role: "user", content: messageText }]);
        
        try {
            await base44.agents.addMessage(conversation, {
                role: "user",
                content: messageText
            });
        } catch (error) {
            console.error("Failed to send message", error);
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <Linkedin className="w-6 h-6 text-[#0077b5]" />
                        LinkedIn Auto-Poster Agent
                    </h1>
                    <p className="text-slate-500 mt-1">Chat with your AI assistant to draft and share Substack jobs to LinkedIn.</p>
                </div>
                <Button variant="outline" asChild>
                    <a href={base44.agents.getWhatsAppConnectURL('linkedin_poster')} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-green-600 hover:text-green-700">
                        <MessageCircle className="w-5 h-5" />
                        Connect to WhatsApp
                    </a>
                </Button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[600px]">
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
                    {loading ? (
                        <div className="h-full flex items-center justify-center">
                            <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
                        </div>
                    ) : messages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-500">
                            <Linkedin className="w-12 h-12 text-slate-300 mb-4" />
                            <p>Send a message to start checking for jobs.</p>
                            <p className="text-sm mt-2">Try saying: "Check for new jobs"</p>
                        </div>
                    ) : (
                        messages.map((msg, idx) => (
                            <MessageBubble key={idx} message={msg} />
                        ))
                    )}
                    <div ref={messagesEndRef} />
                </div>
                
                <div className="p-4 bg-white border-t border-slate-200">
                    <form onSubmit={handleSend} className="flex gap-2">
                        <Input
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            placeholder="Tell the agent what to do..."
                            className="flex-1"
                            disabled={loading || sending}
                        />
                        <Button type="submit" disabled={!inputValue.trim() || loading || sending} className="bg-[#0077b5] hover:bg-[#0077b5]/90">
                            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
}