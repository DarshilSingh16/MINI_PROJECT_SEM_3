import { useState, useRef, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Bot,
  User,
  Send,
  Sparkles,
  Loader2,
  BookOpen,
  PieChart,
  Lightbulb,
  ShieldCheck,
  ChevronRight,
  ArrowRight,
  Info,
} from "lucide-react";
import api from "@/lib/api";

interface Message {
  role: "user" | "assistant";
  content: string;
  mode?: "learn" | "my_money";
  suggestedTopics?: string[];
}

const LEARN_STARTERS = [
  "Explain compound interest like I'm a beginner",
  "What is inflation and why does idle cash shrink?",
  "How do credit cards work and what is the minimum due trap?",
  "What is the difference between mutual funds and stocks?",
  "Explain SIPs with a practical Indian example",
  "How do I build an emergency fund?",
  "What is a CIBIL credit score and how is it calculated?",
];

const MY_MONEY_STARTERS = [
  "Where am I spending most of my money?",
  "Am I spending too much on non-essential purchases?",
  "How much am I saving every month?",
  "How can I improve my savings rate to reach 20%?",
  "What financial habits should I improve this month?",
  "What should I prioritize financially right now?",
];

export default function FinancialCoach() {
  const [mode, setMode] = useState<"learn" | "my_money">("learn");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I am your SpendWise Financial Literacy Coach. I can teach you core money principles in simple, jargon-free Indian Rupee examples, or analyze your actual spending records in **My Money** to help you build responsible habits.\n\nChoose **Learn Finance** to explore concepts, or **Understand My Money** to audit your cash flow!",
      mode: "learn",
      suggestedTopics: [
        "Explain compound interest like I'm a beginner",
        "What is inflation?",
        "Where is most of my money going?",
      ],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (textToSend?: string) => {
    const question = (textToSend || input).trim();
    if (!question || loading) return;

    // Append user message
    setMessages((prev) => [...prev, { role: "user", content: question }]);
    if (!textToSend) setInput("");
    setLoading(true);

    try {
      const res = await api.post("/ai/chat/", {
        question,
        mode,
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: res.data.answer || "I reviewed your question and have no additional notes right now.",
          mode: res.data.mode || mode,
          suggestedTopics: res.data.suggested_topics || [],
        },
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "I encountered a temporary connection issue. Please make sure the SpendWise backend server is running and try again.",
          mode,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-5xl mx-auto">
      {/* Header */}
      <div className="pb-2 border-b border-[#E8E8DF]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#315B43] text-white flex items-center justify-center">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl md:text-[28px] font-bold text-[#26332C] tracking-tight">
              SpendWise AI Financial Coach
            </h1>
            <p className="text-xs text-[#788078] mt-0.5">
              Personalized money educator and data-driven cash flow analyst grounded in Indian Rupees (₹)
            </p>
          </div>
        </div>
      </div>

      {/* Mode Switcher Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setMode("learn")}
          className={`p-3.5 rounded-xl border text-left transition-all flex items-start gap-3 ${
            mode === "learn"
              ? "bg-[#FAF9F5] border-[#315B43] shadow-xs ring-1 ring-[#315B43]"
              : "bg-white border-[#E8E8DF] hover:border-[#315B43]/50"
          }`}
        >
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              mode === "learn" ? "bg-[#315B43] text-white" : "bg-[#F6F5F0] text-[#788078]"
            }`}
          >
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-[#26332C] flex items-center gap-1.5">
              1. Learn Finance Mode
              {mode === "learn" && (
                <span className="text-[10px] font-bold text-[#315B43] bg-[#EBF0EA] px-1.5 py-0.2 rounded">
                  Active
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#788078] mt-0.5">
              Ask about compound interest, inflation, credit scores, SIPs, and debt traps in plain English.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setMode("my_money")}
          className={`p-3.5 rounded-xl border text-left transition-all flex items-start gap-3 ${
            mode === "my_money"
              ? "bg-[#FAF9F5] border-[#315B43] shadow-xs ring-1 ring-[#315B43]"
              : "bg-white border-[#E8E8DF] hover:border-[#315B43]/50"
          }`}
        >
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              mode === "my_money" ? "bg-[#315B43] text-white" : "bg-[#F6F5F0] text-[#788078]"
            }`}
          >
            <PieChart className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-[#26332C] flex items-center gap-1.5">
              2. Understand My Money Mode
              {mode === "my_money" && (
                <span className="text-[10px] font-bold text-[#315B43] bg-[#EBF0EA] px-1.5 py-0.2 rounded">
                  Active
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#788078] mt-0.5">
              Queries your live ledger: where money goes, needs vs wants, savings rate, and habits.
            </p>
          </div>
        </button>
      </div>

      {/* Suggested Starter Chips */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-semibold text-[#788078] flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-[#315B43]" />
          Suggested Questions for {mode === "learn" ? "Financial Literacy" : "Your Actual Ledger"}:
        </span>
        <div className="flex flex-wrap gap-1.5 items-center">
          {(mode === "learn" ? LEARN_STARTERS : MY_MONEY_STARTERS).map((starter, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(starter)}
              disabled={loading}
              className="text-xs px-2.5 py-1 rounded-full bg-white border border-[#E8E8DF] text-[#26332C] hover:border-[#315B43] hover:text-[#315B43] transition-colors shadow-2xs"
            >
              {starter}
            </button>
          ))}
        </div>
      </div>

      {/* Chat History Box */}
      <Card className="bg-white rounded-2xl border border-[#E8E8DF] shadow-2xs overflow-hidden flex flex-col h-[560px]">
        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((msg, i) => {
            const isBot = msg.role === "assistant";
            return (
              <div
                key={i}
                className={`flex items-start gap-3 ${
                  isBot ? "justify-start" : "justify-end"
                }`}
              >
                {isBot && (
                  <div className="w-8 h-8 rounded-lg bg-[#EBF0EA] text-[#315B43] border border-[#D0DDD0] flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-2xl rounded-2xl p-4 text-xs leading-relaxed ${
                    isBot
                      ? "bg-[#FAF9F5] border border-[#E8E8DF] text-[#26332C]"
                      : "bg-[#315B43] text-white shadow-2xs"
                  }`}
                >
                  {isBot && (
                    <div className="flex items-center gap-2 mb-2 pb-1.5 border-b border-[#E8E8DF]">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#315B43]">
                        {msg.mode === "my_money" ? "Ledger Analysis" : "Financial Literacy Explanation"}
                      </span>
                    </div>
                  )}

                  {/* Render content with Markdown-style paragraphs & formatting */}
                  <div className="space-y-2 whitespace-pre-wrap">
                    {msg.content}
                  </div>

                  {/* Follow-up Suggested Topic Pills */}
                  {isBot && msg.suggestedTopics && msg.suggestedTopics.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-[#E8E8DF] space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#788078] flex items-center gap-1">
                        <Lightbulb className="w-3 h-3 text-[#D5A14C]" /> Follow-up Topics to Explore:
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {msg.suggestedTopics.map((topic, tIdx) => (
                          <button
                            key={tIdx}
                            onClick={() => handleSend(topic)}
                            disabled={loading}
                            className="text-[11px] px-2 py-0.5 bg-white rounded border border-[#E8E8DF] text-[#315B43] hover:border-[#315B43] font-medium transition-colors inline-flex items-center gap-1"
                          >
                            {topic} <ChevronRight className="w-2.5 h-2.5" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {!isBot && (
                  <div className="w-8 h-8 rounded-lg bg-[#315B43] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-[#788078] p-3 bg-[#FAF9F5] rounded-xl border border-[#E8E8DF] max-w-xs">
              <Loader2 className="w-4 h-4 animate-spin text-[#315B43]" />
              <span>Analyzing financial principles & ledger...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-3 border-t border-[#E8E8DF] bg-white">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                mode === "learn"
                  ? "Ask about compound interest, SIPs, inflation, credit cards..."
                  : "Ask about your actual spending, needs vs wants, savings rate..."
              }
              disabled={loading}
              className="text-xs h-10 rounded-xl border-[#E8E8DF] focus-visible:ring-[#315B43]"
            />
            <Button
              type="submit"
              disabled={loading || !input.trim()}
              className="h-10 px-4 bg-[#315B43] hover:bg-[#254834] text-white rounded-xl text-xs font-semibold shrink-0"
            >
              <Send className="w-3.5 h-3.5 mr-1" />
              Ask Coach
            </Button>
          </form>

          {/* Educational Disclaimer */}
          <p className="text-[10px] text-[#788078] text-center mt-2 flex items-center justify-center gap-1">
            <ShieldCheck className="w-3 h-3 text-[#315B43]" />
            Educational insights and financial awareness guidance only. Does not constitute registered investment advice.
          </p>
        </div>
      </Card>
    </div>
  );
}
