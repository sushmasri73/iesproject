"use client";

import React, { useState, useRef, useEffect } from "react";
import { Sparkles, Bot, Send, X, AlertCircle, MapPin, CheckCircle, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { DataService } from "@/services/dataService";
import Link from "next/link";

interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  recommendationLink?: string;
  timestamp: string;
}

export function FloatingAIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-1",
      sender: "ai",
      text: "Hello! I'm your DiagnoAI Assistant. I can help you find the best diagnostic centers, compare MRI/blood test prices, check report speeds, or locate nearby home collection services. How can I assist you today?",
      timestamp: "Now"
    }
  ]);

  const quickQueries = [
    "Cheapest MRI in Hyderabad?",
    "Closest center to me?",
    "Where can I get a blood test today?",
    "Which center has home collection?"
  ];

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const handleSend = (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: "user",
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput("");
    setIsTyping(true);

    setTimeout(() => {
      let aiResponseText = "";
      let link: string | undefined = undefined;

      const lower = query.toLowerCase();

      if (lower.includes("mri")) {
        const results = DataService.searchCenters({ testQuery: "MRI", sortBy: "lowestPrice" });
        if (results.length > 0) {
          const cheapest = results[0];
          aiResponseText = `Based on current pricing, **${cheapest.center.name}** offers the lowest rate for MRI scans starting at **₹${cheapest.matchedTest?.price}** (Original ₹${cheapest.matchedTest?.originalPrice}). It has a ${cheapest.center.rating}/5 rating and reports delivered within ${cheapest.matchedTest?.reportTimeHours} hours.`;
          link = `/search?test=MRI`;
        }
      } else if (lower.includes("closest") || lower.includes("near")) {
        const results = DataService.searchCenters({ sortBy: "nearest" });
        if (results.length > 0) {
          const nearest = results[0];
          aiResponseText = `The nearest verified diagnostic center to your current region is **${nearest.center.name}** located just **${nearest.center.distanceKm} km** away at ${nearest.center.address}. Operating hours: ${nearest.center.operatingHours}.`;
          link = `/center/${nearest.center.id}`;
        }
      } else if (lower.includes("blood test") || lower.includes("today") || lower.includes("hba1c")) {
        const results = DataService.searchCenters({ testQuery: "Blood", homeCollectionOnly: true });
        aiResponseText = `You can get blood tests done today with doorstep home collection from centers like **Apollo Diagnostics** or **Thyrocare**. Report delivery is as fast as 6 hours. Fasting may be required depending on the panel.`;
        link = `/search?test=Blood`;
      } else if (lower.includes("home collection")) {
        const results = DataService.searchCenters({ homeCollectionOnly: true });
        aiResponseText = `We found **${results.length} centers** offering free home sample collection. Top recommended: **Thyrocare Reference Lab** and **Vijaya Diagnostic Centre**. Certified phlebotomists follow 100% cold-chain protocol.`;
        link = `/search?homeCollection=true`;
      } else {
        const recs = DataService.getAIRecommendations({
          testQuery: query,
          location: "Hyderabad",
          weights: { priceWeight: 30, ratingWeight: 25, distanceWeight: 20, speedWeight: 15, homeCollectionWeight: 10 }
        });
        if (recs.length > 0) {
          const top = recs[0];
          aiResponseText = `Based on your request, I recommend **${top.center.name}** (${top.aiScore}% Match Score). Key highlights: ${top.reasons.join(", ")}.`;
          link = `/search?q=${encodeURIComponent(query)}`;
        } else {
          aiResponseText = `I analyzed available diagnostic centers for "${query}". You can browse all verified centers, compare prices, or filter by home collection on our Search page.`;
          link = `/search`;
        }
      }

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        text: aiResponseText,
        recommendationLink: link,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
    }, 900);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {/* Trigger Button */}
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="rounded-full h-13 px-5 bg-gradient-to-r from-sky-500 to-teal-500 text-white font-semibold shadow-xl shadow-sky-500/25 hover:scale-105 transition-all flex items-center gap-2.5"
        >
          <div className="relative">
            <Bot className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-emerald-400 border-2 border-slate-900" />
          </div>
          <span>Ask AI Assistant</span>
          <Sparkles className="h-4 w-4 fill-white/20 animate-pulse" />
        </Button>
      )}

      {/* Drawer Dialog */}
      {isOpen && (
        <div className="w-[360px] sm:w-[400px] h-[520px] bg-background border border-border rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
          {/* Drawer Header */}
          <div className="p-3.5 bg-gradient-to-r from-slate-900 to-slate-950 text-white flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-400">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-bold text-xs flex items-center gap-1.5 text-white">
                  DiagnoAI Assistant <Badge variant="outline" className="text-[9px] border-sky-400/40 text-sky-400 py-0 h-4">v2.4</Badge>
                </h3>
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 inline-block" /> Smart Center Discovery
                </span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              className="h-7 w-7 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 p-3.5 overflow-y-auto space-y-3.5 text-xs bg-slate-50/50 dark:bg-slate-950/40">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-2 ${m.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                {m.sender === "ai" && (
                  <div className="h-6 w-6 rounded-full bg-sky-500 text-white flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-bold">
                    AI
                  </div>
                )}
                <div
                  className={`max-w-[82%] p-3 rounded-2xl text-xs leading-relaxed ${
                    m.sender === "user"
                      ? "bg-sky-500 text-white rounded-br-none"
                      : "bg-white dark:bg-slate-900 border border-border text-foreground rounded-bl-none shadow-sm"
                  }`}
                >
                  <p dangerouslySetInnerHTML={{ __html: m.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />

                  {m.recommendationLink && (
                    <Link
                      href={m.recommendationLink}
                      onClick={() => setIsOpen(false)}
                      className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-sky-500 hover:underline"
                    >
                      <span>View matching diagnostic centers</span>
                      <ChevronRight className="h-3 w-3" />
                    </Link>
                  )}
                  <span className={`text-[9px] block mt-1 ${m.sender === "user" ? "text-sky-100 text-right" : "text-muted-foreground"}`}>
                    {m.timestamp}
                  </span>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-2 items-center text-muted-foreground text-xs italic">
                <div className="h-6 w-6 rounded-full bg-sky-500/20 text-sky-500 flex items-center justify-center text-[10px] font-bold">
                  AI
                </div>
                <span>Analyzing diagnostic centers database...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Query Pills */}
          <div className="px-3 py-2 bg-background border-t border-border/60 overflow-x-auto flex gap-1.5 scrollbar-none">
            {quickQueries.map((q, i) => (
              <button
                key={i}
                onClick={() => handleSend(q)}
                className="whitespace-nowrap px-2.5 py-1 rounded-full bg-accent/60 hover:bg-sky-500/10 hover:text-sky-500 text-[10px] font-medium transition-colors text-muted-foreground border border-border/50"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <div className="p-3 border-t bg-background flex items-center gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Ask about tests, prices, or centers..."
              className="text-xs h-9 focus-visible:ring-sky-500"
            />
            <Button
              onClick={() => handleSend()}
              disabled={!input.trim()}
              size="icon"
              className="h-9 w-9 bg-sky-500 hover:bg-sky-600 text-white rounded-lg shrink-0"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>

          {/* Non-Medical Disclaimer */}
          <div className="bg-amber-500/10 border-t border-amber-500/20 px-3 py-1.5 flex items-center gap-1.5 text-[9.5px] text-amber-600 dark:text-amber-400">
            <AlertCircle className="h-3 w-3 shrink-0" />
            <span>Assists with center discovery & pricing. Does not provide medical diagnosis.</span>
          </div>
        </div>
      )}
    </div>
  );
}
