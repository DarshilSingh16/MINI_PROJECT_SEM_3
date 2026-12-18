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
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Sparkles,
  Loader2,
  AlertTriangle,
  CheckCircle,
  PieChart,
  ShieldAlert,
  Plus,
  Save,
  Edit2,
  Wallet,
  TrendingUp,
} from "lucide-react";
import api from "@/lib/api";
import AddIncomeModal from "@/components/AddIncomeModal";

export default function BudgetPlanner() {
  const [budget, setBudget] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [targetSavings, setTargetSavings] = useState("5000");
  const [defaultSavings, setDefaultSavings] = useState("5000");
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [savingTarget, setSavingTarget] = useState(false);
  const [checkingOverspending, setCheckingOverspending] = useState(false);
  const [overspendingData, setOverspendingData] = useState<any>(null);
  const [isAddIncomeOpen, setIsAddIncomeOpen] = useState(false);

  // Add / Edit Category Limit state
  const [isAddLimitOpen, setIsAddLimitOpen] = useState(false);
  const [selectedCatId, setSelectedCatId] = useState("");
  const [customCatName, setCustomCatName] = useState("");
  const [limitAmount, setLimitAmount] = useState("");
  const [savingLimit, setSavingLimit] = useState(false);

  // Inline editing of a category limit
  const [editingCatId, setEditingCatId] = useState<number | null>(null);
  const [editingValue, setEditingValue] = useState("");

  const fetchData = async () => {
    try {
      const [bRes, cRes, pRes, oRes] = await Promise.all([
        api.get("/budgets/"),
        api.get("/categories/"),
        api.get("/auth/profile/"),
        api.get("/budgets/check-overspending/"),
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

      if (pRes.data?.default_savings_target) {
        setDefaultSavings(String(pRes.data.default_savings_target));
      }
      setOverspendingData(oRes.data);
    } catch (err) {
      console.error("Failed to fetch budget data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleGenerateAIBudget = async () => {
    setGenerating(true);
    try {
      const res = await api.post("/ai/budget/", {
        target_savings: Number(targetSavings) || 0,
      });
      setBudget(res.data);
      const oRes = await api.get("/budgets/check-overspending/");
      setOverspendingData(oRes.data);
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
      alert("Savings target updated successfully!");
    } catch (err) {
      alert("Failed to update savings target.");
    } finally {
      setSavingTarget(false);
    }
  };

  const handleSetAsDefaultSavings = async () => {
    try {
      await api.patch("/auth/profile/", {
        default_savings_target: Number(targetSavings) || 5000,
      });
      setDefaultSavings(targetSavings);
      alert(`₹${Number(targetSavings).toLocaleString()} set as your default monthly savings amount!`);
    } catch (err) {
      alert("Failed to update default savings.");
    }
  };

  const handleCheckOverspending = async () => {
    setCheckingOverspending(true);
    try {
      const res = await api.get("/budgets/check-overspending/");
      setOverspendingData(res.data);
      if (res.data.has_overspent) {
        alert(`Overspending detected in ${res.data.overspent_categories.length} category!`);
      } else {
        alert("Great job! All categories are currently within their budget limits.");
      }
    } catch (err) {
      console.error("Error checking overspending", err);
    } finally {
      setCheckingOverspending(false);
    }
  };

  const handleAddOrUpdateCategoryLimit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!limitAmount || isNaN(Number(limitAmount))) return;
    setSavingLimit(true);

    try {
      let finalCatId = selectedCatId;

      if (customCatName.trim()) {
        const catRes = await api.post("/categories/", { name: customCatName.trim() });
        finalCatId = String(catRes.data.id);
        await api.get("/categories/").then((r) => setCategories(r.data?.results || r.data || []));
      }

      const res = await api.post("/budgets/set-limits/", {
        category_limits: [
          {
            category_id: Number(finalCatId),
            limit_amount: Number(limitAmount),
          },
        ],
      });
      setBudget(res.data);
      setIsAddLimitOpen(false);
      setCustomCatName("");
      setLimitAmount("");
      const oRes = await api.get("/budgets/check-overspending/");
      setOverspendingData(oRes.data);
    } catch (err) {
      alert("Failed to set category limit.");
    } finally {
      setSavingLimit(false);
    }
  };

  const handleInlineUpdate = async (catId: number) => {
    if (!editingValue || isNaN(Number(editingValue))) {
      setEditingCatId(null);
      return;
    }
    try {
      const res = await api.post("/budgets/set-limits/", {
        category_limits: [
          {
            category_id: catId,
            limit_amount: Number(editingValue),
          },
        ],
      });
      setBudget(res.data);
      setEditingCatId(null);
      const oRes = await api.get("/budgets/check-overspending/");
      setOverspendingData(oRes.data);
    } catch (err) {
      alert("Failed to update limit.");
    }
  };

  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const limits = budget?.category_limits || [];
  const overspentList = overspendingData?.overspent_categories || [];

  return (
    <div className="space-y-6 pb-12 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-[26px] font-bold text-[#26332C] tracking-tight leading-tight flex items-center gap-2">
            <PieChart className="w-6 h-6 text-[#315B43]" />
            Budget Planner & Limits
          </h1>
          <p className="text-xs text-[#788078] mt-0.5">
            Configure category spending caps, target savings, and real-time variance
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCheckOverspending}
            disabled={checkingOverspending}
            className="border-[#E8E8DF] text-[#26332C] hover:bg-white text-xs h-8"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-[#D5A14C]" />
            {checkingOverspending ? "Checking..." : "Check Overspending"}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsAddIncomeOpen(true)}
            className="bg-[#EBF0EA] border-[#DEE6DC] text-[#315B43] hover:bg-[#DEE6DC] text-xs font-semibold h-8"
          >
            <TrendingUp className="w-3.5 h-3.5 text-[#438568]" /> Add Income
          </Button>

          <Dialog open={isAddLimitOpen} onOpenChange={setIsAddLimitOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-[#315B43] hover:bg-[#274935] text-white text-xs font-semibold h-8 shadow-2xs">
                <Plus className="w-3.5 h-3.5" /> Add Category Limit
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md bg-white p-6 rounded-2xl border border-[#E8E8DF] shadow-xl">
              <DialogHeader>
                <DialogTitle className="text-base font-bold text-[#26332C]">
                  Set Category Spending Limit
                </DialogTitle>
              </DialogHeader>

              <form onSubmit={handleAddOrUpdateCategoryLimit} className="space-y-4 mt-2">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-[#26332C]">Choose Category</Label>
                  <select
                    value={selectedCatId}
                    onChange={(e) => setSelectedCatId(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-[#E8E8DF] bg-white text-xs text-[#26332C] focus:outline-none focus:border-[#315B43]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-[#26332C]">
                    Or Create New Category
                  </Label>
                  <Input
                    placeholder="e.g. Gym, Pet Care, Gadgets..."
                    value={customCatName}
                    onChange={(e) => setCustomCatName(e.target.value)}
                    className="h-9 text-xs"
                  />
                  <p className="text-[11px] text-[#788078]">Leave blank to use selected category above.</p>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="limit" className="text-xs font-semibold text-[#26332C]">
                    Monthly Spending Limit (₹)
                  </Label>
                  <Input
                    id="limit"
                    type="number"
                    required
                    placeholder="e.g. 6000"
                    value={limitAmount}
                    onChange={(e) => setLimitAmount(e.target.value)}
                    className="h-9 text-xs"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={savingLimit}
                  className="w-full h-9 bg-[#315B43] hover:bg-[#274935] text-white font-semibold rounded-lg mt-2 text-xs"
                >
                  {savingLimit ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Save Limit"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* OVERSPENDING LIVE WARNING BANNER */}
      {overspentList.length > 0 && (
        <div className="p-4 bg-[#FAF3F1] border border-[#C77C69]/30 rounded-xl shadow-2xs">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-[#C77C69] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-[#26332C]">
                Overspending Alert: Budget Exceeded
              </div>
              <p className="text-xs text-[#788078] mt-0.5">
                The following categories have surpassed their monthly spending caps:
              </p>
              <div className="mt-2 space-y-1 text-xs">
                {overspentList.map((item: any, i: number) => (
                  <div key={i} className="flex items-center justify-between font-medium text-[#26332C]">
                    <span>
                      • <strong>{item.category_name}</strong>: Spent {formatINR(item.spent)} / {formatINR(item.limit)}
                    </span>
                    <span className="bg-[#FAF3F1] border border-[#C77C69]/30 px-2 py-0.5 rounded text-[#C77C69] font-bold">
                      +{formatINR(item.overspent_amount)} over ({item.percentage}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SAVINGS TARGET MANAGER CARD */}
      <Card className="p-4 bg-white border border-[#E8E8DF] rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Wallet className="w-4 h-4 text-[#315B43]" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#26332C]">Monthly Savings Target</h2>
            </div>
            <p className="text-xs text-[#788078] mt-0.5">
              Adjust how much you aim to save this month, or persist it as your profile default.
            </p>
            <div className="text-[11px] text-[#788078] mt-0.5">
              Default Profile Target: <strong className="text-[#26332C]">{formatINR(Number(defaultSavings))}</strong>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <div className="relative">
              <span className="absolute left-3 top-2 text-xs text-[#788078] font-bold">₹</span>
              <Input
                type="number"
                value={targetSavings}
                onChange={(e) => setTargetSavings(e.target.value)}
                className="w-28 pl-6 h-8 text-xs font-bold rounded-lg border-[#E8E8DF]"
              />
            </div>
            <Button
              size="sm"
              onClick={handleSaveSavingsTarget}
              disabled={savingTarget}
              className="h-8 bg-[#315B43] hover:bg-[#274935] text-white text-xs font-semibold"
            >
              {savingTarget ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3 mr-1" />}
              Save Target
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleSetAsDefaultSavings}
              className="h-8 border-[#E8E8DF] text-[#26332C] text-xs hover:bg-[#F6F5F0]"
            >
              Set as Default
            </Button>
          </div>
        </div>
      </Card>

      {/* AI Budget Generation Panel */}
      <Card className="p-4 bg-white border border-[#E8E8DF] rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#26332C] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#315B43]" />
              Smart Budget Allocation with AI
            </h2>
            <p className="text-xs text-[#788078] mt-0.5 max-w-xl">
              Calculates balanced category limits based on your past transactions and target savings of {formatINR(Number(targetSavings))}.
            </p>
          </div>

          <Button
            size="sm"
            onClick={handleGenerateAIBudget}
            disabled={generating}
            className="h-8 bg-[#315B43] hover:bg-[#274935] text-white font-semibold rounded-lg text-xs gap-1.5 shrink-0 shadow-2xs"
          >
            {generating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            {generating ? "Allocating..." : "Generate AI Budget"}
          </Button>
        </div>
      </Card>

      {/* Category Budgets Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#788078]">
            Category Spending Limits & Live Consumption
          </h2>
          <span className="text-[11px] text-[#788078]">Click pencil icon to edit inline</span>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center p-12 gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-[#315B43]" />
            <span className="text-xs text-[#788078]">Loading budget caps...</span>
          </div>
        ) : limits.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {limits.map((item: any) => {
              const limit = Number(item.limit_amount) || 1;
              const spent = Number(item.spent_amount) || 0;
              const pct = Math.min(100, Math.round((spent / limit) * 100));
              const isOver = spent > limit;
              const isWarning = pct >= 80 && !isOver;
              const isEditing = editingCatId === item.category;

              return (
                <Card
                  key={item.id}
                  className={`p-4 bg-white rounded-xl border transition-all shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-3 ${
                    isOver
                      ? "border-[#C77C69]/40 bg-[#FAF3F1]/30"
                      : isWarning
                      ? "border-[#D5A14C]/40"
                      : "border-[#E8E8DF]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-[#26332C]">{item.category_name}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                        isOver
                          ? "bg-[#FAF3F1] border border-[#C77C69]/30 text-[#C77C69]"
                          : isWarning
                          ? "bg-[#FDF9F0] border border-[#D5A14C]/30 text-[#D5A14C]"
                          : "bg-[#EBF0EA] border border-[#DEE6DC] text-[#438568]"
                      }`}
                    >
                      {isOver ? (
                        <>
                          <AlertTriangle className="w-2.5 h-2.5" /> Exceeded (+{formatINR(spent - limit)})
                        </>
                      ) : isWarning ? (
                        <>
                          <AlertTriangle className="w-2.5 h-2.5" /> High ({pct}%)
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-2.5 h-2.5" /> On Track
                        </>
                      )}
                    </span>
                  </div>

                  {/* Limit Amount & Inline Editor */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs text-[#788078]">
                      <span>Spent: <strong className="text-[#26332C]">{formatINR(spent)}</strong></span>
                      {isEditing ? (
                        <div className="flex items-center gap-1">
                          <Input
                            type="number"
                            value={editingValue}
                            onChange={(e) => setEditingValue(e.target.value)}
                            className="w-16 h-6 text-xs px-1.5"
                            autoFocus
                          />
                          <Button
                            size="sm"
                            onClick={() => handleInlineUpdate(item.category)}
                            className="h-6 px-2 text-[10px] bg-[#315B43] text-white"
                          >
                            Save
                          </Button>
                        </div>
                      ) : (
                        <span className="flex items-center gap-1">
                          Limit: <strong className="text-[#26332C]">{formatINR(limit)}</strong>
                          <button
                            onClick={() => {
                              setEditingCatId(item.category);
                              setEditingValue(String(limit));
                            }}
                            className="p-0.5 hover:text-[#315B43] text-[#788078]"
                            title="Edit limit"
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>
                        </span>
                      )}
                    </div>

                    <div className="w-full bg-[#E8E8DF] rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-2 rounded-full transition-all duration-300 ${
                          isOver ? "bg-[#C77C69]" : isWarning ? "bg-[#D5A14C]" : "bg-[#438568]"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="text-[11px] text-[#788078] flex items-center justify-between">
                    <span>{pct}% consumed</span>
                    <span>Remaining: {formatINR(Math.max(0, limit - spent))}</span>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="p-8 text-center bg-white rounded-xl border border-[#E8E8DF]">
            <PieChart className="w-8 h-8 text-[#B7C5B5] mx-auto mb-2" />
            <p className="text-xs text-[#26332C] font-semibold">No active category limits set.</p>
            <p className="text-[11px] text-[#788078] mt-1 max-w-sm mx-auto">
              Click "Add Category Limit" to define custom caps or use "Generate AI Budget" to create automated limits based on your spending.
            </p>
          </Card>
        )}
      </div>

      {/* Dedicated Add Income Modal */}
      <AddIncomeModal
        open={isAddIncomeOpen}
        onOpenChange={setIsAddIncomeOpen}
        onSuccess={fetchData}
      />
    </div>
  );
}
