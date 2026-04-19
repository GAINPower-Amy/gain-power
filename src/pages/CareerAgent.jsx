import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import MessageBubble from "@/components/shared/MessageBubble";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, Bot, Loader2 } from "lucide-react";

export default function CareerAgent() {
    const [conversation, setConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef(null);

    useEffect(() => {
        let unsubscribe;
        const initChat = async () => {
            try {
                // Ensure auth
                const isAuth = await base44.auth.isAuthenticated();
                if (!isAuth) {
                    base44.auth.redirectToLogin(window.location.href);
                    return;
                }

                const convs = await base44.agents.listConversations({ agent_name: "career_agent" });
                let currentConv = convs[0];
                if (!currentConv) {
                    currentConv = await base44.agents.createConversation({
                        agent_name: "career_agent",
                        metadata: { name: "Career Coaching Session" }
                    });
                }
                setConversation(currentConv);
                
                unsubscribe = base44.agents.subscribeToConversation(currentConv.id, (data) => {
                    setMessages(data.messages || []);
                    // scroll to bottom
                    setTimeout(() => {
                        if (scrollRef.current) {
                            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
                        }
                    }, 100);
                });
            } catch (err) {
                console.error("Failed to init chat", err);
            }
        };
        initChat();
        return () => { if (unsubscribe) unsubscribe(); };
    }, []);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || !conversation) return;

        const text = input;
        setInput("");
        setIsLoading(true);
        try {
            await base44.agents.addMessage(conversation, {
                role: "user",
                content: text
            });
            setTimeout(() => {
                if (scrollRef.current) {
                    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
                }
            }, 100);
        } catch (err) {
            console.error("Failed to send message", err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto px-4 py-8 h-[calc(100vh-80px)] flex flex-col">
            <div className="bg-white rounded-2xl border border-black/10 shadow-sm flex flex-col h-full overflow-hidden">
                <div className="p-6 border-b border-black/10 bg-slate-50 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-[#144fd9] rounded-xl flex items-center justify-center text-white">
                            <Bot className="w-6 h-6" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold">AI Democracy Career Coach</h1>
                            <p className="text-sm text-slate-500">Your personal guide for career growth</p>
                        </div>
                    </div>
                    <a
                        href={base44.agents.getWhatsAppConnectURL('career_agent')}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-[#144fd9] hover:underline font-medium flex items-center gap-1"
                    >
                        💬 Chat on WhatsApp
                    </a>
                </div>

                <div 
                    className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50" 
                    ref={scrollRef}
                >
                    {messages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-400">
                            <Bot className="w-12 h-12 mb-4 opacity-50" />
                            <p>Send a message to start your coaching session.</p>
                        </div>
                    ) : (
                        messages.map((msg, i) => (
                            <MessageBubble key={i} message={msg} />
                        ))
                    )}
                </div>

                <div className="p-4 bg-white border-t border-black/10">
                    <form onSubmit={handleSend} className="flex gap-2">
                        <Input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask for resume advice, interview tips, or job matches..."
                            className="flex-1 rounded-xl"
                            disabled={!conversation || isLoading}
                        />
                        <Button 
                            type="submit" 
                            disabled={!input.trim() || !conversation || isLoading}
                            className="rounded-xl bg-[#144fd9] hover:bg-[#144fd9]/90"
                        >
                            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
}