import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  PieChart,
  Target,
  Sparkles,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Plus,
  Trash2,
  Calendar,
  Save,
  ShieldCheck,
  Info,
  ArrowRight,
  TrendingUp,
  ShieldAlert,
} from "lucide-react";
import api from "@/lib/api";

export default function BudgetGoals() {
  const [activeTab, setActiveTab] = useState<"BUDGET" | "GOALS">("BUDGET");
  const [loading, setLoading] = useState(true);

  // Budget Planner State
  const [budget, setBudget] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [targetSavings, setTargetSavings] = useState("5000");
  const [generating, setGenerating] = useState(false);
  const [savingTarget, setSavingTarget] = useState(false);
  const [overspendingData, setOverspendingData] = useState<any>(null);

  // Add Limit State
  const [isAddLimitOpen, setIsAddLimitOpen] = useState(false);
  const [selectedCatId, setSelectedCatId] = useState("");
  const [customCatName, setCustomCatName] = useState("");
  const [limitAmount, setLimitAmount] = useState("");
  const [savingLimit, setSavingLimit] = useState(false);

  // Savings Goals State
  const [goals, setGoals] = useState<any[]>([]);
  const [isAddGoalOpen, setIsAddGoalOpen] = useState(false);
  const [goalName, setGoalName] = useState("");
  const [goalTargetAmount, setGoalTargetAmount] = useState("");
  const [goalCurrentAmount, setGoalCurrentAmount] = useState("0");
  const [goalTargetDate, setGoalTargetDate] = useState("");
  const [savingGoal, setSavingGoal] = useState(false);

  // Quick Deposit to Goal State
  const [depositGoalId, setDepositGoalId] = useState<number | null>(null);
  const [depositAmount, setDepositAmount] = useState("");

  const fetchData = async () => {
    try {
      const [bRes, cRes, oRes, gRes] = await Promise.all([
        api.get("/budgets/"),
        api.get("/categories/"),
        api.get("/budgets/check-overspending/"),
        api.get("/savings-goals/"),
      ]);

      const budgets = bRes.data?.results || bRes.data || [];
      if (budgets.length > 0) {
        setBudget(budgets[0]);
        if (budgets[0].total_savings_target) {
          setTargetSavings(String(budgets[0].total_savings_target));
        }
      }

      const cats = cRes.data?.results || cRes.data || [];
      setCategories(cats);
      if (cats.length > 0) setSelectedCatId(String(cats[0].id));

      setOverspendingData(oRes.data);
      setGoals(gRes.data?.results || gRes.data || []);
    } catch (err) {
      console.error("Failed to load budget and goals data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const handleGenerateAIBudget = async () => {
    setGenerating(true);
    try {
      const res = await api.post("/ai/budget/", {
        target_savings: Number(targetSavings) || 0,
      });
      setBudget(res.data);
      const oRes = await api.get("/budgets/check-overspending/");
      setOverspendingData(oRes.data);
      alert("AI Budget generated based on your spending history and savings target!");
    } catch (err) {
      alert("Error generating AI budget. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveSavingsTarget = async () => {
    setSavingTarget(true);
    try {
      const res = await api.post("/budgets/set-limits/", {
        total_savings_target: Number(targetSavings) || 0,
      });
      setBudget(res.data);
      alert("Target savings goal saved for current month!");
    } catch (err) {
      alert("Failed to update savings target.");
    } finally {
      setSavingTarget(false);
    }
  };

  const handleSaveCategoryLimit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!limitAmount || isNaN(Number(limitAmount))) return;
    setSavingLimit(true);

    try {
      let catId = selectedCatId;
      if (selectedCatId === "NEW") {
        if (!customCatName.trim()) return;
        const cRes = await api.post("/categories/", { name: customCatName.trim() });
        catId = String(cRes.data.id);
        await fetchData();
      }

      const currentLimits = budget?.category_limits || [];
      const updatedLimits = currentLimits
        .filter((l: any) => String(l.category) !== String(catId))
        .map((l: any) => ({
          category_id: l.category,
          limit_amount: Number(l.limit_amount),
        }));

      updatedLimits.push({
        category_id: Number(catId),
        limit_amount: Number(limitAmount),
      });

      const res = await api.post("/budgets/set-limits/", {
        category_limits: updatedLimits,
      });

      setBudget(res.data);
      setIsAddLimitOpen(false);
      setLimitAmount("");
      setCustomCatName("");
      const oRes = await api.get("/budgets/check-overspending/");
      setOverspendingData(oRes.data);
    } catch (err) {
      alert("Error updating category budget limit.");
    } finally {
      setSavingLimit(false);
    }
  };

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalName || !goalTargetAmount || !goalTargetDate) return;
    setSavingGoal(true);

    try {
      await api.post("/savings-goals/", {
        name: goalName,
        target_amount: Number(goalTargetAmount),
        current_amount: Number(goalCurrentAmount) || 0,
        target_date: goalTargetDate,
      });
      setIsAddGoalOpen(false);
      setGoalName("");
      setGoalTargetAmount("");
      setGoalCurrentAmount("0");
      setGoalTargetDate("");
      const gRes = await api.get("/savings-goals/");
      setGoals(gRes.data?.results || gRes.data || []);
    } catch (err) {
      alert("Failed to create savings goal.");
    } finally {
      setSavingGoal(false);
    }
  };

  const handleDeleteGoal = async (id: number) => {
    if (!window.confirm("Are you sure you want to remove this financial goal?")) return;
    try {
      await api.delete(`/savings-goals/${id}/`);
      setGoals((prev) => prev.filter((g) => g.id !== id));
    } catch (err) {
      alert("Failed to delete goal.");
    }
  };

  const handleDepositToGoal = async (goalId: number) => {
    if (!depositAmount || isNaN(Number(depositAmount))) return;
    const goal = goals.find((g) => g.id === goalId);
    if (!goal) return;

    try {
      const newAmount = Number(goal.current_amount) + Number(depositAmount);
      const res = await api.patch(`/savings-goals/${goalId}/`, {
        current_amount: newAmount,
      });
      setGoals((prev) => prev.map((g) => (g.id === goalId ? res.data : g)));
      setDepositGoalId(null);
      setDepositAmount("");
    } catch (err) {
      alert("Failed to contribute to goal.");
    }
  };

  const limits = budget?.category_limits || [];
  const totalBudgeted = limits.reduce((acc: number, l: any) => acc + Number(l.limit_amount || 0), 0);
  const totalSpent = limits.reduce((acc: number, l: any) => acc + Number(l.spent_amount || 0), 0);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#315B43]" />
        <p className="text-xs font-medium text-[#788078]">Loading budget & savings plans...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-[#E8E8DF]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl md:text-[28px] font-bold text-[#26332C] tracking-tight">
              Budget & Goals Planning Center
            </h1>
          </div>
          <p className="text-xs text-[#788078] mt-1">
            Allocate your monthly income realistically and track milestones for emergency funds and long-term aspirations.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1 bg-[#F6F5F0] p-1 rounded-lg border border-[#E8E8DF]">
          <button
            type="button"
            onClick={() => setActiveTab("BUDGET")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all ${
              activeTab === "BUDGET"
                ? "bg-white text-[#315B43] shadow-2xs"
                : "text-[#788078] hover:text-[#26332C]"
            }`}
          >
            <PieChart className="w-3.5 h-3.5" />
            Monthly Budget Limits
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("GOALS")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all ${
              activeTab === "GOALS"
                ? "bg-white text-[#315B43] shadow-2xs"
                : "text-[#788078] hover:text-[#26332C]"
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            Savings & Emergency Goals ({goals.length})
          </button>
        </div>
      </div>

      {/* OVERSPENDING ALERT BAR */}
      {overspendingData?.has_overspent && (
        <Card className="p-4 bg-[#FDF2F0] border border-[#F5C2B8] rounded-xl text-[#A63D2E] flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-[#C77C69]" />
          <div className="flex-1">
            <h3 className="text-xs font-bold uppercase tracking-wider">
              Budget Alert: Categories Exceeding Limit
            </h3>
            <p className="text-xs text-[#7C2D22] mt-0.5">
              {overspendingData.overspent_categories?.map((c: any) => (
                <span key={c.category_id} className="mr-3">
                  <strong>{c.category_name}:</strong> Spent {formatINR(c.spent)} of {formatINR(c.limit)} ({c.percentage}%)
                </span>
              ))}
            </p>
          </div>
        </Card>
      )}

      {/* TAB 1: MONTHLY BUDGET */}
      {activeTab === "BUDGET" && (
        <div className="space-y-6">
          {/* Target Savings Input & AI Generator */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <Card className="md:col-span-7 p-5 bg-white border border-[#E8E8DF] rounded-xl shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#788078]">
                    Monthly Savings Target
                  </h3>
                  <p className="text-xs text-[#26332C] mt-0.5 font-medium">
                    How much do you intend to keep and save this month?
                  </p>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#EBF0EA] text-[#315B43]">
                  Pay Yourself First
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-2.5 text-xs text-[#788078] font-bold">₹</span>
                  <Input
                    type="number"
                    value={targetSavings}
                    onChange={(e) => setTargetSavings(e.target.value)}
                    className="pl-7 h-9 text-xs rounded-lg border-[#E8E8DF]"
                    placeholder="e.g. 5000"
                  />
                </div>
                <Button
                  size="sm"
                  onClick={handleSaveSavingsTarget}
                  disabled={savingTarget}
                  className="bg-[#315B43] hover:bg-[#254834] text-white text-xs h-9 px-4"
                >
                  {savingTarget ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : <Save className="w-3.5 h-3.5 mr-1" />}
                  Save Target
                </Button>
              </div>

              <p className="text-[11px] text-[#788078]">
                Setting your savings goal first prevents lifestyle inflation by treating savings as a mandatory monthly expense.
              </p>
            </Card>

            <Card className="md:col-span-5 p-5 bg-linear-to-br from-white to-[#F9F9F5] border border-[#E8E8DF] rounded-xl shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[#FAF4E6] text-[#D5A14C] flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <h3 className="text-xs font-bold text-[#26332C]">Intelligent Budget Generator</h3>
                </div>
                <p className="text-xs text-[#788078] mt-1.5 leading-relaxed">
                  Automatically generates category limits matching the 50/30/20 guideline and your historical spending patterns.
                </p>
              </div>

              <Button
                size="sm"
                onClick={handleGenerateAIBudget}
                disabled={generating}
                className="mt-3 bg-[#D5A14C] hover:bg-[#C2903C] text-white text-xs h-9 font-medium"
              >
                {generating ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <Sparkles className="w-3.5 h-3.5 mr-1.5" />}
                Generate Smart Allocations
              </Button>
            </Card>
          </div>

          {/* Budget Overview Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <Card className="p-4 bg-white border border-[#E8E8DF] rounded-xl shadow-2xs">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#788078]">
                Total Budgeted Limits
              </span>
              <div className="text-xl font-bold text-[#26332C] mt-1.5">
                {formatINR(totalBudgeted)}
              </div>
              <div className="text-[11px] text-[#788078] mt-1">{limits.length} categories constrained</div>
            </Card>

            <Card className="p-4 bg-white border border-[#E8E8DF] rounded-xl shadow-2xs">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#788078]">
                Actual Spent So Far
              </span>
              <div className="text-xl font-bold text-[#26332C] mt-1.5">
                {formatINR(totalSpent)}
              </div>
              <div className="text-[11px] text-[#788078] mt-1">
                {totalBudgeted > 0 ? Math.round((totalSpent / totalBudgeted) * 100) : 0}% of budget utilized
              </div>
            </Card>

            <Card className="p-4 bg-white border border-[#E8E8DF] rounded-xl shadow-2xs">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#315B43]">
                Remaining Safety Buffer
              </span>
              <div className="text-xl font-bold text-[#315B43] mt-1.5">
                {formatINR(Math.max(0, totalBudgeted - totalSpent))}
              </div>
              <div className="text-[11px] text-[#788078] mt-1">Unspent capacity this month</div>
            </Card>
          </div>

          {/* Category Limits List */}
          <Card className="bg-white border border-[#E8E8DF] rounded-xl shadow-2xs overflow-hidden">
            <div className="p-4 border-b border-[#E8E8DF] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#26332C]">Category Spending Limits</h3>
                <p className="text-xs text-[#788078]">Set limits on discretionary categories to keep spending disciplined</p>
              </div>

              <Button
                size="sm"
                onClick={() => setIsAddLimitOpen(true)}
                className="bg-[#315B43] hover:bg-[#254834] text-white text-xs h-8"
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> Set Category Limit
              </Button>
            </div>

            <div className="p-4 space-y-3">
              {limits.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#788078] space-y-2">
                  <p>No category limits set for this month.</p>
                  <Button
                    size="sm"
                    onClick={handleGenerateAIBudget}
                    className="bg-[#315B43] text-white text-xs"
                  >
                    Generate Smart Allocations
                  </Button>
                </div>
              ) : (
                limits.map((l: any) => {
                  const limitVal = Number(l.limit_amount);
                  const spentVal = Number(l.spent_amount);
                  const pct = limitVal > 0 ? Math.round((spentVal / limitVal) * 100) : 0;
                  const isExceeded = spentVal > limitVal;

                  return (
                    <div
                      key={l.id}
                      className="p-3.5 bg-[#FAF9F5] border border-[#E8E8DF] rounded-xl space-y-2 hover:border-[#315B43]/40 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-xs font-bold text-[#26332C]">{l.category_name}</span>
                          <span className="text-[11px] text-[#788078] ml-2">
                            {formatINR(spentVal)} spent of {formatINR(limitVal)}
                          </span>
                        </div>
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded ${
                            isExceeded
                              ? "bg-[#FDF2F0] text-[#A63D2E] border border-[#F5C2B8]"
                              : pct >= 80
                              ? "bg-[#FAF4E6] text-[#D5A14C]"
                              : "bg-[#EBF0EA] text-[#315B43]"
                          }`}
                        >
                          {pct}% Consumed
                        </span>
                      </div>

                      {/* Progress Bar */}
                      <div className="w-full h-2 bg-[#E8E8DF] rounded-full overflow-hidden">
                        <div
                          style={{ width: `${Math.min(pct, 100)}%` }}
                          className={`h-full rounded-full transition-all duration-300 ${
                            isExceeded
                              ? "bg-[#C77C69]"
                              : pct >= 80
                              ? "bg-[#D5A14C]"
                              : "bg-[#315B43]"
                          }`}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </Card>
        </div>
      )}

      {/* TAB 2: SAVINGS & EMERGENCY GOALS */}
      {activeTab === "GOALS" && (
        <div className="space-y-6">
          {/* Emergency Fund Primer Banner */}
          <Card className="p-4 bg-[#FAF9F5] border border-[#E8E8DF] rounded-xl flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#315B43] shrink-0 mt-0.5" />
            <div className="text-xs text-[#26332C] space-y-1">
              <span className="font-bold">The Rule of Financial Grounding: Emergency Fund First</span>
              <p className="text-[#525E57] leading-relaxed">
                Before aggressively investing in stocks or mutual funds, establish an Emergency Buffer equal to at least <strong>3 to 6 months</strong> of your mandatory living expenses (Rent, bills, food). This ensures you never have to liquidate long-term investments during sudden market drops or personal emergencies.
              </p>
            </div>
          </Card>

          {/* Goal Action Bar */}
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#26332C] uppercase tracking-wider">
              Active Financial Goals ({goals.length})
            </h3>
            <Button
              size="sm"
              onClick={() => setIsAddGoalOpen(true)}
              className="bg-[#315B43] hover:bg-[#254834] text-white text-xs h-9 px-3.5"
            >
              <Plus className="w-3.5 h-3.5 mr-1.5" /> Create New Goal
            </Button>
          </div>

          {/* Goals Grid */}
          {goals.length === 0 ? (
            <Card className="p-12 text-center text-xs text-[#788078] space-y-2 bg-white border border-[#E8E8DF] rounded-xl">
              <Target className="w-8 h-8 text-[#315B43] mx-auto opacity-40" />
              <p className="font-semibold text-sm text-[#26332C]">No savings goals yet</p>
              <p>Create an Emergency Fund target or plan for a laptop, certification, or trip.</p>
              <Button
                size="sm"
                onClick={() => setIsAddGoalOpen(true)}
                className="bg-[#315B43] text-white text-xs mt-2"
              >
                Create Emergency Fund Goal
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {goals.map((g) => {
                const pct = Math.min(100, Math.round(g.progress_percent || 0));
                const remaining = Math.max(0, Number(g.target_amount) - Number(g.current_amount));

                return (
                  <Card
                    key={g.id}
                    className="p-5 bg-white border border-[#E8E8DF] rounded-xl shadow-2xs space-y-3.5 hover:border-[#315B43]/50 transition-colors flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#315B43]">
                            Financial Milestone
                          </span>
                          <h3 className="text-base font-bold text-[#26332C] mt-0.5">{g.name}</h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteGoal(g.id)}
                          className="text-[#788078] hover:text-[#C77C69] p-1"
                          title="Delete goal"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Amounts & Progress */}
                      <div className="mt-3 space-y-1.5">
                        <div className="flex items-baseline justify-between text-xs">
                          <span className="font-bold text-lg text-[#26332C]">
                            {formatINR(g.current_amount)}
                          </span>
                          <span className="text-[#788078]">
                            Target: {formatINR(g.target_amount)}
                          </span>
                        </div>

                        {/* Progress bar */}
                        <div className="w-full h-2.5 bg-[#F0F0EB] rounded-full overflow-hidden">
                          <div
                            style={{ width: `${pct}%` }}
                            className="h-full bg-[#315B43] rounded-full transition-all duration-300"
                          />
                        </div>

                        <div className="flex justify-between text-[11px] text-[#788078] pt-0.5">
                          <span>{pct}% Achieved</span>
                          <span>{formatINR(remaining)} to go</span>
                        </div>
                      </div>

                      {/* Timeline & Suggested Monthly Deposit */}
                      <div className="mt-3 p-2.5 bg-[#FAF9F5] rounded-lg border border-[#E8E8DF] text-[11px] space-y-1">
                        <div className="flex items-center justify-between text-[#788078]">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-[#315B43]" /> Target Date:
                          </span>
                          <span className="font-semibold text-[#26332C]">{g.target_date}</span>
                        </div>

                        {g.suggested_monthly_contribution > 0 && (
                          <div className="flex items-center justify-between text-[#315B43] pt-0.5 font-medium">
                            <span>Suggested Monthly:</span>
                            <span className="font-bold">{formatINR(g.suggested_monthly_contribution)}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Quick Deposit Form */}
                    <div className="pt-2 border-t border-[#E8E8DF]">
                      {depositGoalId === g.id ? (
                        <div className="flex items-center gap-1.5">
                          <Input
                            type="number"
                            placeholder="Deposit amount ₹"
                            value={depositAmount}
                            onChange={(e) => setDepositAmount(e.target.value)}
                            className="h-8 text-xs border-[#E8E8DF]"
                          />
                          <Button
                            size="sm"
                            onClick={() => handleDepositToGoal(g.id)}
                            className="h-8 px-2.5 bg-[#315B43] text-white text-xs shrink-0"
                          >
                            Add
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setDepositGoalId(null);
                              setDepositAmount("");
                            }}
                            className="h-8 px-2 text-xs"
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setDepositGoalId(g.id)}
                          className="w-full text-xs h-8 border-[#E8E8DF] hover:border-[#315B43] hover:text-[#315B43]"
                        >
                          <Plus className="w-3 h-3 mr-1" /> Add Savings Deposit
                        </Button>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Set Category Limit Dialog */}
      {isAddLimitOpen && (
        <Dialog open={isAddLimitOpen} onOpenChange={setIsAddLimitOpen}>
          <DialogContent className="max-w-md bg-white p-6 rounded-2xl border border-[#E8E8DF] shadow-xl">
            <DialogHeader>
              <DialogTitle className="text-base font-bold text-[#26332C]">
                Set Category Budget Limit
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleSaveCategoryLimit} className="space-y-4 mt-2">
              <div className="space-y-1">
                <Label className="text-xs font-semibold text-[#26332C]">Select Category</Label>
                <select
                  value={selectedCatId}
                  onChange={(e) => setSelectedCatId(e.target.value)}
                  className="w-full h-9 rounded-lg border border-[#E8E8DF] bg-white px-3 py-1 text-xs text-[#26332C]"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                  <option value="NEW">+ Create New Category</option>
                </select>
              </div>

              {selectedCatId === "NEW" && (
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-[#26332C]">Category Name</Label>
                  <Input
                    placeholder="e.g. Subscriptions, Gym, Coffee..."
                    value={customCatName}
                    onChange={(e) => setCustomCatName(e.target.value)}
                    className="h-9 text-xs"
                  />
                </div>
              )}

              <div className="space-y-1">
                <Label className="text-xs font-semibold text-[#26332C]">
                  Monthly Limit (₹ INR)
                </Label>
                <Input
                  type="number"
                  placeholder="e.g. 4000"
                  value={limitAmount}
                  onChange={(e) => setLimitAmount(e.target.value)}
                  className="h-9 text-xs"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAddLimitOpen(false)}
                  className="text-xs h-9"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={savingLimit}
                  className="bg-[#315B43] hover:bg-[#254834] text-white text-xs h-9"
                >
                  {savingLimit ? "Saving..." : "Save Limit"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}

      {/* Create Goal Dialog */}
      {isAddGoalOpen && (
        <Dialog open={isAddGoalOpen} onOpenChange={setIsAddGoalOpen}>
          <DialogContent className="max-w-md bg-white p-6 rounded-2xl border border-[#E8E8DF] shadow-xl">
            <DialogHeader>
              <DialogTitle className="text-base font-bold text-[#26332C]">
                Create Financial Goal
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleCreateGoal} className="space-y-4 mt-2">
              <div className="space-y-1">
                <Label className="text-xs font-semibold text-[#26332C]">Goal Name</Label>
                <Input
                  placeholder="e.g. 6-Month Emergency Fund, Laptop, Exam Fees..."
                  value={goalName}
                  onChange={(e) => setGoalName(e.target.value)}
                  className="h-9 text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-[#26332C]">Target Amount (₹)</Label>
                  <Input
                    type="number"
                    placeholder="e.g. 50000"
                    value={goalTargetAmount}
                    onChange={(e) => setGoalTargetAmount(e.target.value)}
                    className="h-9 text-xs"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-[#26332C]">Already Saved (₹)</Label>
                  <Input
                    type="number"
                    placeholder="e.g. 10000"
                    value={goalCurrentAmount}
                    onChange={(e) => setGoalCurrentAmount(e.target.value)}
                    className="h-9 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold text-[#26332C]">Target Date</Label>
                <Input
                  type="date"
                  value={goalTargetDate}
                  onChange={(e) => setGoalTargetDate(e.target.value)}
                  className="h-9 text-xs"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAddGoalOpen(false)}
                  className="text-xs h-9"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={savingGoal}
                  className="bg-[#315B43] hover:bg-[#254834] text-white text-xs h-9"
                >
                  {savingGoal ? "Creating..." : "Establish Goal"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
