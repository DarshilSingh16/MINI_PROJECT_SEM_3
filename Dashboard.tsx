import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Percent,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  ReceiptText,
  Loader2,
  RefreshCw,
  Plus,
  AlertTriangle,
  Lightbulb,
  GraduationCap,
  ChevronRight,
  Info,
  CheckCircle2,
  Compass,
  ArrowRight,
  Flame,
  ShieldCheck,
  Target,
  BarChart2,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";
import api from "@/lib/api";
import AddTransactionModal from "@/components/AddTransactionModal";
import AddIncomeModal from "@/components/AddIncomeModal";

const CATEGORY_COLORS: Record<string, string> = {
  Food: "#C77C69", // Terracotta
  Rent: "#438568", // Forest
  Bills: "#D5A14C", // Amber
  Shopping: "#879B83", // Sage
  Transportation: "#5A7359", // Olive
  Entertainment: "#C29B72", // Clay
  Healthcare: "#4A6255", // Slate Forest
  Education: "#B7C5B5", // Soft Neutral
  Others: "#788078", // Slate
};

export default function Dashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [isAddIncomeOpen, setIsAddIncomeOpen] = useState(false);
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

  const fetchDashboard = async () => {
    try {
      const res = await api.get("/analytics/dashboard/");
      setData(res.data);
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDashboard();
  };

  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#315B43]" />
        <p className="text-xs font-medium text-[#788078]">Loading your financial overview...</p>
      </div>
    );
  }

  const spending = data?.spending_habits || {};
  const tip = data?.tip_of_the_day || {};
  const nextSteps = data?.next_steps || [];
  const learning = data?.learning_summary || { completed_lessons: 0, total_lessons: 18, completion_pct: 0, habit_streak_avg: 0 };
  const habitsData = [
    { name: "Needs (Essential)", value: spending.essential_spending || 0, color: "#315B43" },
    { name: "Wants (Discretionary)", value: spending.discretionary_spending || 0, color: "#C77C69" },
    { name: "Savings & Invest", value: spending.savings_investments || 0, color: "#D5A14C" },
  ].filter((item) => item.value > 0);

  return (
    <div className="space-y-6 pb-12 max-w-7xl">
      {/* Header & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-[#E8E8DF]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl md:text-[28px] font-bold text-[#26332C] tracking-tight">
              Financial Awareness Hub
            </h1>
            <span className="text-[11px] font-semibold bg-[#EBF0EA] text-[#315B43] px-2 py-0.5 rounded-full border border-[#D0DDD0]">
              Don't just track. Understand.
            </span>
          </div>
          <p className="text-xs text-[#788078] mt-1">
            Understand your money flow, build healthy financial habits, and learn lifelong money principles.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
            className="border-[#E8E8DF] text-[#26332C] hover:bg-[#F0F0EB] text-xs h-9 font-medium"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${refreshing ? "animate-spin text-[#315B43]" : ""}`} />
            Refresh
          </Button>

          <Button
            onClick={() => setIsAddExpenseOpen(true)}
            size="sm"
            className="bg-[#C77C69] hover:bg-[#B36855] text-white text-xs h-9 px-3.5 font-medium shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            Log Expense
          </Button>

          <Button
            onClick={() => setIsAddIncomeOpen(true)}
            size="sm"
            className="bg-[#315B43] hover:bg-[#254834] text-white text-xs h-9 px-3.5 font-medium shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            Add Income
          </Button>
        </div>
      </div>

      {/* SECTION A: Personal Financial Overview */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-sm font-semibold text-[#26332C] uppercase tracking-wider">
              A. Personal Financial Overview
            </h2>
            <p className="text-xs text-[#788078]">
              Your core numbers explained with transparent educational definitions
            </p>
          </div>
          <Link
            to="/money"
            className="text-xs font-semibold text-[#315B43] hover:underline flex items-center gap-1"
          >
            View Cash Flow <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {/* Total Income */}
          <Card className="p-4 bg-white border border-[#E8E8DF] rounded-xl relative overflow-hidden shadow-2xs hover:border-[#315B43]/40 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#788078]">
                Total Inflow
              </span>
              <div className="w-7 h-7 rounded-lg bg-[#EBF0EA] text-[#315B43] flex items-center justify-center">
                <ArrowUpRight className="w-4 h-4" />
              </div>
            </div>
            <div className="text-xl font-bold text-[#26332C] mt-2">
              {formatINR(data?.total_income || 0)}
            </div>
            <div className="text-[11px] text-[#788078] mt-1 flex items-center justify-between">
              <span>Salary: {formatINR(data?.monthly_income_total || 0)}</span>
              <button
                type="button"
                onClick={() => setActiveTooltip(activeTooltip === "inflow" ? null : "inflow")}
                className="text-[#315B43] hover:opacity-75 p-0.5"
                title="Explain metric"
              >
                <Info className="w-3.5 h-3.5" />
              </button>
            </div>
            {activeTooltip === "inflow" && (
              <div className="mt-2 text-[11px] p-2 bg-[#F6F5F0] rounded-lg border border-[#E8E8DF] text-[#26332C] animate-fade-in">
                <strong>What this means:</strong> The total cash entering your accounts this period from your salary, stipend, or freelance gigs.
              </div>
            )}
          </Card>

          {/* Total Expenses */}
          <Card className="p-4 bg-white border border-[#E8E8DF] rounded-xl relative overflow-hidden shadow-2xs hover:border-[#C77C69]/40 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#788078]">
                Total Outflow
              </span>
              <div className="w-7 h-7 rounded-lg bg-[#FBEBE8] text-[#C77C69] flex items-center justify-center">
                <ArrowDownRight className="w-4 h-4" />
              </div>
            </div>
            <div className="text-xl font-bold text-[#26332C] mt-2">
              {formatINR(data?.total_expense || 0)}
            </div>
            <div className="text-[11px] text-[#788078] mt-1 flex items-center justify-between">
              <span>All expenses recorded</span>
              <button
                type="button"
                onClick={() => setActiveTooltip(activeTooltip === "outflow" ? null : "outflow")}
                className="text-[#315B43] hover:opacity-75 p-0.5"
                title="Explain metric"
              >
                <Info className="w-3.5 h-3.5" />
              </button>
            </div>
            {activeTooltip === "outflow" && (
              <div className="mt-2 text-[11px] p-2 bg-[#F6F5F0] rounded-lg border border-[#E8E8DF] text-[#26332C] animate-fade-in">
                <strong>What this means:</strong> The sum of all money leaving your pocket for needs and discretionary wants. Keeping this below 80% of income protects your financial future.
              </div>
            )}
          </Card>

          {/* Current Balance */}
          <Card className="p-4 bg-white border border-[#E8E8DF] rounded-xl relative overflow-hidden shadow-2xs hover:border-[#315B43]/40 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#788078]">
                Current Balance
              </span>
              <div className="w-7 h-7 rounded-lg bg-[#EBF0EA] text-[#315B43] flex items-center justify-center">
                <Wallet className="w-4 h-4" />
              </div>
            </div>
            <div className="text-xl font-bold text-[#26332C] mt-2">
              {formatINR(data?.total_balance || 0)}
            </div>
            <div className="text-[11px] text-[#788078] mt-1 flex items-center justify-between">
              <span>Inflow &minus; Outflow</span>
              <button
                type="button"
                onClick={() => setActiveTooltip(activeTooltip === "balance" ? null : "balance")}
                className="text-[#315B43] hover:opacity-75 p-0.5"
                title="Explain metric"
              >
                <Info className="w-3.5 h-3.5" />
              </button>
            </div>
            {activeTooltip === "balance" && (
              <div className="mt-2 text-[11px] p-2 bg-[#F6F5F0] rounded-lg border border-[#E8E8DF] text-[#26332C] animate-fade-in">
                <strong>What this means:</strong> Net retained cash reserve from your tracked ledger. This is the unspent capital available to build emergency funds or invest.
              </div>
            )}
          </Card>

          {/* Net Savings */}
          <Card className="p-4 bg-white border border-[#E8E8DF] rounded-xl relative overflow-hidden shadow-2xs hover:border-[#D5A14C]/40 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#788078]">
                Net Savings
              </span>
              <div className="w-7 h-7 rounded-lg bg-[#FAF4E6] text-[#D5A14C] flex items-center justify-center">
                <PiggyBank className="w-4 h-4" />
              </div>
            </div>
            <div className="text-xl font-bold text-[#26332C] mt-2">
              {formatINR(data?.savings || 0)}
            </div>
            <div className="text-[11px] text-[#788078] mt-1 flex items-center justify-between">
              <span>Target: {formatINR(data?.current_savings_target || 5000)}</span>
              <button
                type="button"
                onClick={() => setActiveTooltip(activeTooltip === "savings" ? null : "savings")}
                className="text-[#315B43] hover:opacity-75 p-0.5"
                title="Explain metric"
              >
                <Info className="w-3.5 h-3.5" />
              </button>
            </div>
            {activeTooltip === "savings" && (
              <div className="mt-2 text-[11px] p-2 bg-[#F6F5F0] rounded-lg border border-[#E8E8DF] text-[#26332C] animate-fade-in">
                <strong>What this means:</strong> Surplus income kept rather than consumed. Consistent monthly savings is the foundation of compound interest.
              </div>
            )}
          </Card>

          {/* Savings Rate */}
          <Card className="p-4 bg-[#315B43] text-white rounded-xl relative overflow-hidden shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#D0DDD0]">
                Savings Rate
              </span>
              <div className="w-7 h-7 rounded-lg bg-white/10 text-white flex items-center justify-center">
                <Percent className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold mt-2 flex items-baseline gap-1">
              <span>{data?.savings_rate || 0}%</span>
              <span className="text-[10px] text-[#A3B899] font-normal">
                {Number(data?.savings_rate) >= 20 ? "Excellent (&ge;20%)" : "Target: &ge;20%"}
              </span>
            </div>
            <div className="text-[11px] text-[#D0DDD0] mt-1 flex items-center justify-between">
              <span>Percentage kept</span>
              <button
                type="button"
                onClick={() => setActiveTooltip(activeTooltip === "rate" ? null : "rate")}
                className="text-[#D0DDD0] hover:text-white p-0.5"
                title="Explain metric"
              >
                <Info className="w-3.5 h-3.5" />
              </button>
            </div>
            {activeTooltip === "rate" && (
              <div className="mt-2 text-[11px] p-2 bg-white/15 rounded-lg border border-white/20 text-white animate-fade-in">
                <strong>What this means:</strong> <em>(Total Savings &divide; Total Income) &times; 100</em>. Financial educators recommend keeping at least 20% of your earnings.
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* SECTION B & C: Spending Habits Awareness + Financial Tip of the Day */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* SECTION B: Your Spending Habits */}
        <Card className="lg:col-span-7 p-5 bg-white border border-[#E8E8DF] rounded-xl shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E8E8DF] pb-3">
            <div>
              <h2 className="text-sm font-semibold text-[#26332C] uppercase tracking-wider flex items-center gap-1.5">
                <BarChart2 className="w-4 h-4 text-[#315B43]" />
                B. Your Spending Habits
              </h2>
              <p className="text-xs text-[#788078]">
                Understand your behavior: Essential (Needs) vs Discretionary (Wants)
              </p>
            </div>
            <Link
              to="/money"
              className="text-xs font-semibold text-[#315B43] hover:underline flex items-center gap-0.5"
            >
              Classify Spends <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Needs vs Wants Breakdown Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#26332C]">50/30/20 Balance Check</span>
              <span className="text-[11px] text-[#788078]">
                Needs: {spending.needs_percentage || 0}% | Wants: {spending.wants_percentage || 0}%
              </span>
            </div>

            {/* Visual segmented progress bar */}
            <div className="w-full h-4 bg-[#F0F0EB] rounded-full overflow-hidden flex shadow-inner">
              <div
                style={{ width: `${Math.min(spending.needs_percentage || 0, 100)}%` }}
                className="bg-[#315B43] transition-all"
                title={`Needs: ₹${spending.essential_spending || 0} (${spending.needs_percentage || 0}%)`}
              />
              <div
                style={{ width: `${Math.min(spending.wants_percentage || 0, 100)}%` }}
                className="bg-[#C77C69] transition-all"
                title={`Wants: ₹${spending.discretionary_spending || 0} (${spending.wants_percentage || 0}%)`}
              />
              <div
                style={{ width: `${Math.min(spending.savings_percentage || 0, 100)}%` }}
                className="bg-[#D5A14C] transition-all"
                title={`Savings: ₹${spending.savings_investments || 0} (${spending.savings_percentage || 0}%)`}
              />
            </div>

            {/* Legend with definitions */}
            <div className="grid grid-cols-3 gap-2 pt-1 text-center">
              <div className="p-2 bg-[#F6F5F0] rounded-lg border border-[#E8E8DF]">
                <div className="text-[10px] uppercase font-bold text-[#315B43] flex items-center justify-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#315B43]" /> Needs (50% max)
                </div>
                <div className="text-sm font-bold text-[#26332C] mt-0.5">
                  {formatINR(spending.essential_spending || 0)}
                </div>
                <div className="text-[10px] text-[#788078]">Rent, bills, groceries</div>
              </div>

              <div className="p-2 bg-[#F6F5F0] rounded-lg border border-[#E8E8DF]">
                <div className="text-[10px] uppercase font-bold text-[#C77C69] flex items-center justify-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#C77C69]" /> Wants (30% max)
                </div>
                <div className="text-sm font-bold text-[#26332C] mt-0.5">
                  {formatINR(spending.discretionary_spending || 0)}
                </div>
                <div className="text-[10px] text-[#788078]">Dining, shopping, OTT</div>
              </div>

              <div className="p-2 bg-[#F6F5F0] rounded-lg border border-[#E8E8DF]">
                <div className="text-[10px] uppercase font-bold text-[#D5A14C] flex items-center justify-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#D5A14C]" /> Savings (&ge;20%)
                </div>
                <div className="text-sm font-bold text-[#26332C] mt-0.5">
                  {formatINR(spending.savings_investments || 0)}
                </div>
                <div className="text-[10px] text-[#788078]">Emergency fund, SIP</div>
              </div>
            </div>
          </div>

          {/* Month Comparison & Top Spending Category Insight */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {/* Top Category Card */}
            <div className="p-3.5 bg-[#FAF9F5] rounded-xl border border-[#E8E8DF]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#788078]">
                Largest Spending Category
              </span>
              {spending.top_category ? (
                <div className="mt-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#26332C]">
                      {spending.top_category.name}
                    </span>
                    <span className="text-sm font-bold text-[#C77C69]">
                      {formatINR(spending.top_category.value)}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#788078] mt-1 leading-snug">
                    Consuming{" "}
                    <strong>
                      {Math.round(
                        (spending.top_category.value / Math.max(data?.total_expense || 1, 1)) * 100
                      )}
                      %
                    </strong>{" "}
                    of your outflow. Reviewing discretionary purchases here offers your highest immediate savings.
                  </p>
                </div>
              ) : (
                <p className="text-xs text-[#788078] mt-1">No expense records logged yet.</p>
              )}
            </div>

            {/* Month-over-Month Comparison */}
            <div className="p-3.5 bg-[#FAF9F5] rounded-xl border border-[#E8E8DF]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#788078]">
                Pacing vs. Previous Month
              </span>
              <div className="mt-1.5">
                <p className="text-xs font-medium text-[#26332C] leading-snug">
                  {spending.month_comparison?.summary_note ||
                    "Tracking active. Keep logging daily spends to unlock month-over-month reflections."}
                </p>
                <div className="text-[10px] text-[#788078] mt-1.5 flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-[#D5A14C]" />
                  Goal: Keep spending consistent with your budget limits.
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* SECTION C: Financial Tip of the Day */}
        <Card className="lg:col-span-5 p-5 bg-linear-to-br from-white to-[#F9F9F5] border border-[#E8E8DF] rounded-xl shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#E8E8DF] pb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#FAF4E6] text-[#D5A14C] flex items-center justify-center">
                  <Lightbulb className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#D5A14C]">
                    Financial Literacy Concept
                  </span>
                  <h2 className="text-xs font-bold text-[#26332C]">C. Daily Money Lesson</h2>
                </div>
              </div>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#EBF0EA] text-[#315B43] border border-[#D0DDD0]">
                Concept #{tip.id || 1}
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              <div className="inline-block px-2 py-0.5 text-[11px] font-bold text-[#315B43] bg-[#EBF0EA] rounded">
                {tip.concept || "Inflation & Purchasing Power"}
              </div>
              <h3 className="text-base font-bold text-[#26332C] leading-snug">
                {tip.title || "Why Idle Cash Loses Value Over Time"}
              </h3>
              <p className="text-xs text-[#525E57] leading-relaxed">
                {tip.explanation ||
                  "Inflation is the gradual rise in prices over time. If inflation is 6% and your savings account earns 3%, your idle cash effectively loses purchasing power every single year."}
              </p>

              {tip.example && (
                <div className="p-3 bg-white rounded-lg border border-[#E8E8DF] text-xs text-[#26332C] space-y-1 shadow-2xs">
                  <div className="font-semibold text-[11px] text-[#788078] uppercase tracking-wider">
                    Practical Indian Example:
                  </div>
                  <p className="text-xs text-[#26332C] leading-relaxed">{tip.example}</p>
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-[#E8E8DF] flex items-center justify-between">
            <span className="text-[11px] text-[#788078]">Learn the full curriculum</span>
            <Link
              to={tip.lesson_link || "/learn"}
              className="text-xs font-semibold bg-[#315B43] hover:bg-[#254834] text-white px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 transition-colors shadow-2xs"
            >
              Learn More <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </Card>
      </div>

      {/* SECTION D & E: Your Next Financial Step + Learning Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* SECTION D: Your Next Financial Step */}
        <Card className="lg:col-span-7 p-5 bg-white border border-[#E8E8DF] rounded-xl shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E8E8DF] pb-3">
            <div>
              <h2 className="text-sm font-semibold text-[#26332C] uppercase tracking-wider flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-[#315B43]" />
                D. Your Next Financial Step
              </h2>
              <p className="text-xs text-[#788078]">
                Tailored recommendations derived from your real cash flow and goals
              </p>
            </div>
            <Link
              to="/coach"
              className="text-xs font-semibold text-[#315B43] hover:underline flex items-center gap-0.5"
            >
              Ask Financial Coach <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {nextSteps.map((step: any, index: number) => (
              <div
                key={step.id || index}
                className="p-3.5 bg-[#FAF9F5] border border-[#E8E8DF] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[#315B43]/50 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-[#EBF0EA] text-[#315B43] flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">
                    {index + 1}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-[#26332C]">{step.title}</h3>
                    <p className="text-[11px] text-[#788078] mt-0.5 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>

                <Link
                  to={step.link}
                  className="shrink-0 text-xs font-semibold bg-white border border-[#E8E8DF] text-[#26332C] hover:border-[#315B43] hover:text-[#315B43] px-3 py-1.5 rounded-lg inline-flex items-center justify-center gap-1 transition-colors shadow-2xs"
                >
                  {step.action_label} <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            ))}
          </div>

          <div className="p-3 bg-[#EBF0EA]/60 rounded-xl border border-[#D0DDD0] text-xs text-[#315B43] flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 shrink-0 text-[#315B43]" />
            <span>
              All recommendations prioritize emergency buffer preservation before high-risk investments.
            </span>
          </div>
        </Card>

        {/* SECTION E: Learning Progress */}
        <Card className="lg:col-span-5 p-5 bg-white border border-[#E8E8DF] rounded-xl shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E8E8DF] pb-3">
            <div>
              <h2 className="text-sm font-semibold text-[#26332C] uppercase tracking-wider flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 text-[#315B43]" />
                E. Financial Literacy Progress
              </h2>
              <p className="text-xs text-[#788078]">
                Structured modules mastered across the curriculum
              </p>
            </div>
            <Link
              to="/learn"
              className="text-xs font-semibold text-[#315B43] hover:underline flex items-center gap-0.5"
            >
              Curriculum <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3.5">
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold text-[#26332C]">Lessons Completed</span>
                <span className="font-bold text-[#315B43]">
                  {learning.completed_lessons} / {learning.total_lessons} ({learning.completion_pct}%)
                </span>
              </div>
              <div className="w-full h-2.5 bg-[#F0F0EB] rounded-full overflow-hidden">
                <div
                  style={{ width: `${learning.completion_pct}%` }}
                  className="h-full bg-[#315B43] rounded-full transition-all duration-300"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="p-3 bg-[#FAF9F5] rounded-xl border border-[#E8E8DF]">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#788078]">
                  Curriculum Modules
                </div>
                <div className="text-base font-bold text-[#26332C] mt-0.5">6 Structured</div>
                <div className="text-[10px] text-[#315B43] mt-0.5 font-medium">Beginner to Investing</div>
              </div>

              <div className="p-3 bg-[#FAF9F5] rounded-xl border border-[#E8E8DF]">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#788078]">
                  Habit Consistency
                </div>
                <div className="text-base font-bold text-[#26332C] mt-0.5">
                  {learning.habit_streak_avg} Days
                </div>
                <div className="text-[10px] text-[#D5A14C] mt-0.5 font-medium">Tracking Routine</div>
              </div>
            </div>

            <div className="p-3 bg-[#FAF9F5] rounded-xl border border-[#E8E8DF] space-y-1.5">
              <div className="text-[11px] font-bold text-[#26332C] flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-[#315B43]" /> Next Suggested Topic:
              </div>
              <p className="text-xs text-[#788078]">
                Module 3: Why Savings Matter & Building a 3-6 Month Emergency Fund
              </p>
              <Link
                to="/learn?mod=3&les=1"
                className="text-xs font-semibold text-[#315B43] hover:underline inline-flex items-center gap-1 mt-1"
              >
                Jump to Lesson <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </Card>
      </div>

      {/* Overspending Alerts (If Any) */}
      {data?.overspending?.has_overspent && (
        <Card className="p-4 bg-[#FDF2F0] border border-[#F5C2B8] rounded-xl text-[#A63D2E] flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-[#C77C69]" />
          <div className="flex-1">
            <h3 className="text-xs font-bold uppercase tracking-wider">
              Budget Warning: Limit Exceeded in Current Month
            </h3>
            <p className="text-xs text-[#7C2D22] mt-0.5">
              You have exceeded your budgeted limit in{" "}
              {data.overspending.overspent_categories?.map((c: any) => c.category_name).join(", ")}.
              Review your discretionary spending in Budget & Goals.
            </p>
          </div>
          <Link
            to="/budget-goals"
            className="text-xs font-bold text-[#C77C69] hover:underline shrink-0"
          >
            Adjust Limits &rarr;
          </Link>
        </Card>
      )}

      {/* Modals for Quick Actions */}
      {isAddExpenseOpen && (
        <AddTransactionModal
          open={isAddExpenseOpen}
          isOpen={isAddExpenseOpen}
          onOpenChange={setIsAddExpenseOpen}
          onClose={() => setIsAddExpenseOpen(false)}
          onSuccess={fetchDashboard}
        />
      )}

      {isAddIncomeOpen && (
        <AddIncomeModal
          open={isAddIncomeOpen}
          isOpen={isAddIncomeOpen}
          onOpenChange={setIsAddIncomeOpen}
          onClose={() => setIsAddIncomeOpen(false)}
          onSuccess={fetchDashboard}
        />
      )}
    </div>
  );
}
