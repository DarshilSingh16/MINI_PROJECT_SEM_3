import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Bot, User, Send, Sparkles, Loader2 } from "lucide-react";
import api from "@/lib/api";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const STARTER_PROMPTS = [
  "Where is most of my money going?",
  "How can I save ₹5,000 every month?",
  "Am I spending too much on food?",
  "Which expenses should I reduce first?",
  "Can I afford a new purchase right now?",
];

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I am your SpendWise financial advisor. I analyze your actual ledger and budget limits to identify savings opportunities and guide your cash flow. How can I assist you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async (textToSend?: string) => {
    const question = (textToSend || input).trim();
    if (!question || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: question }]);
    if (!textToSend) setInput("");
    setLoading(true);

    try {
      const res = await api.post("/ai/chat/", { question });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.data.answer || "I reviewed your records and have no additional recommendations right now." },
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "I encountered a temporary connection issue. Please ensure the backend server is running and try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      <div>
        <h1 className="text-[26px] font-bold text-[#26332C] tracking-tight leading-tight flex items-center gap-2.5">
          <Bot className="w-6 h-6 text-[#315B43]" />
          AI Financial Assistant
        </h1>
        <p className="text-xs text-[#788078] mt-0.5">
          Data-driven financial insights and advice grounded in your actual transaction history
        </p>
      </div>

      {/* Suggested Starter Chips */}
      <div className="flex flex-wrap gap-1.5 items-center">
        <span className="text-[11px] font-semibold text-[#788078] flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-[#315B43]" /> Suggested:
        </span>
        {STARTER_PROMPTS.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(prompt)}
            disabled={loading}
            className="text-xs px-2.5 py-1 rounded-full bg-white border border-[#E8E8DF] text-[#26332C] hover:border-[#315B43] hover:text-[#315B43] transition-colors shadow-2xs"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat History Box */}
      <Card className="bg-white rounded-xl border border-[#E8E8DF] shadow-[0_1px_3px_rgba(0,0,0,0.03)] overflow-hidden flex flex-col h-[520px]">
        <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
          {messages.map((msg, i) => {
            const isBot = msg.role === "assistant";
            return (
              <div
                key={i}
                className={`flex items-start gap-2.5 ${
                  isBot ? "justify-start" : "justify-end"
                }`}
              >
                {isBot && (
                  <div className="w-7 h-7 rounded-lg bg-[#EBF0EA] border border-[#DEE6DC] text-[#315B43] flex items-center justify-center shrink-0">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    isBot
                      ? "bg-[#FAF9F5] text-[#26332C] border border-[#E8E8DF]"
                      : "bg-[#315B43] text-white shadow-2xs"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
                {!isBot && (
                  <div className="w-7 h-7 rounded-lg bg-[#243B30] text-white flex items-center justify-center shrink-0">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            );
          })}
          {loading && (
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-[#EBF0EA] border border-[#DEE6DC] text-[#315B43] flex items-center justify-center shrink-0">
                <Bot className="w-3.5 h-3.5" />
              </div>
              <div className="bg-[#FAF9F5] text-[#788078] border border-[#E8E8DF] rounded-xl px-3.5 py-2 text-xs flex items-center gap-2">
                <Loader2 className="w-3 h-3 animate-spin text-[#315B43]" />
                Analyzing financial ledger...
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-3 border-t border-[#E8E8DF] bg-[#FAF9F5]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <Input
              placeholder="Ask a financial question (e.g. How can I optimize my monthly subscriptions?)..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="bg-white rounded-lg border-[#E8E8DF] h-9 text-xs"
            />
            <Button
              type="submit"
              disabled={loading || !input.trim()}
              className="h-9 px-4 bg-[#315B43] hover:bg-[#274935] text-white rounded-lg text-xs"
            >
              <Send className="w-3.5 h-3.5" />
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
