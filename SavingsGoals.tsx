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
import { Target, Plus, Loader2, Sparkles, Trash2, Calendar, TrendingUp } from "lucide-react";
import api from "@/lib/api";

export default function SavingsGoals() {
  const [goals, setGoals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);

  // Form states
  const [name, setName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [currentAmount, setCurrentAmount] = useState("0");
  const [targetDate, setTargetDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchGoals = async () => {
    try {
      const res = await api.get("/savings-goals/");
      setGoals(res.data?.results || res.data || []);
    } catch (err) {
      console.error("Failed to load goals", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/savings-goals/", {
        name,
        target_amount: Number(targetAmount),
        current_amount: Number(currentAmount) || 0,
        target_date: targetDate,
      });
      setIsOpen(false);
      setName("");
      setTargetAmount("");
      setCurrentAmount("0");
      setTargetDate("");
      fetchGoals();
    } catch (err) {
      console.error("Error creating goal", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddFunds = async (goal: any) => {
    const amountStr = prompt(`Add amount to ${goal.name} (in ₹):`);
    if (!amountStr || isNaN(Number(amountStr))) return;
    const added = Number(amountStr);
    try {
      await api.patch(`/savings-goals/${goal.id}/`, {
        current_amount: Number(goal.current_amount) + added,
      });
      fetchGoals();
    } catch (err) {
      console.error("Failed to add funds", err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this savings goal?")) return;
    try {
      await api.delete(`/savings-goals/${id}/`);
      setGoals((prev) => prev.filter((g) => g.id !== id));
    } catch (err) {
      console.error("Failed to delete goal", err);
    }
  };

  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  return (
    <div className="space-y-6 pb-12 max-w-5xl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-[26px] font-bold text-[#26332C] tracking-tight leading-tight flex items-center gap-2">
            <Target className="w-6 h-6 text-[#315B43]" />
            Savings Goals
          </h1>
          <p className="text-xs text-[#788078] mt-0.5">
            Set milestone targets, track progress, and calculate required monthly contributions
          </p>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-[#315B43] hover:bg-[#274935] text-white gap-1.5 text-xs font-semibold h-8 shadow-2xs">
              <Plus className="w-3.5 h-3.5" /> New Goal
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md bg-white p-6 rounded-2xl border border-[#E8E8DF] shadow-xl">
            <DialogHeader>
              <DialogTitle className="text-base font-bold text-[#26332C]">Create Savings Goal</DialogTitle>
            </DialogHeader>

            <form onSubmit={handleCreate} className="space-y-4 mt-2">
              <div className="space-y-1">
                <Label htmlFor="name" className="text-xs font-semibold text-[#26332C]">Goal Name</Label>
                <Input
                  id="name"
                  required
                  placeholder="e.g. Emergency Fund / Tech Gear / Travel"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-9 rounded-lg border-[#E8E8DF] text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="targetAmount" className="text-xs font-semibold text-[#26332C]">Target Amount (₹)</Label>
                <Input
                  id="targetAmount"
                  type="number"
                  required
                  placeholder="e.g. 50000"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  className="h-9 rounded-lg border-[#E8E8DF] text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="currentAmount" className="text-xs font-semibold text-[#26332C]">Already Saved (₹)</Label>
                <Input
                  id="currentAmount"
                  type="number"
                  placeholder="0"
                  value={currentAmount}
                  onChange={(e) => setCurrentAmount(e.target.value)}
                  className="h-9 rounded-lg border-[#E8E8DF] text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="targetDate" className="text-xs font-semibold text-[#26332C]">Target Date</Label>
                <Input
                  id="targetDate"
                  type="date"
                  required
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="h-9 rounded-lg border-[#E8E8DF] text-xs"
                />
              </div>

              <Button
                type="submit"
                disabled={submitting}
                className="w-full h-9 bg-[#315B43] hover:bg-[#274935] text-white font-semibold rounded-lg mt-2 text-xs"
              >
                {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Create Goal"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Goals Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-12 gap-2">
          <Loader2 className="w-6 h-6 animate-spin text-[#315B43]" />
          <span className="text-xs text-[#788078]">Loading savings goals...</span>
        </div>
      ) : goals.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {goals.map((g) => {
            const current = Number(g.current_amount) || 0;
            const target = Number(g.target_amount) || 1;
            const pct = Math.min(100, Math.round((current / target) * 100));
            const remaining = Math.max(0, target - current);

            let monthsLeft = 1;
            if (g.target_date) {
              const diffMs = new Date(g.target_date).getTime() - new Date().getTime();
              monthsLeft = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24 * 30)));
            }
            const monthlyRequired = Math.round(remaining / monthsLeft);

            return (
              <Card key={g.id} className="p-4 bg-white rounded-xl border border-[#E8E8DF] shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-3.5">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="font-bold text-sm text-[#26332C]">{g.name}</h2>
                    <div className="flex items-center gap-1.5 text-[11px] text-[#788078] mt-0.5">
                      <Calendar className="w-3 h-3 text-[#879B83]" />
                      Target: {g.target_date}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(g.id)}
                    className="p-1 text-[#788078] hover:text-[#C77C69] rounded transition-colors"
                    title="Delete goal"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-baseline">
                    <span className="text-lg font-bold text-[#438568]">{formatINR(current)}</span>
                    <span className="text-[11px] text-[#788078]">of {formatINR(target)}</span>
                  </div>

                  <div className="w-full bg-[#E8E8DF] rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-[#438568] h-2 rounded-full transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="flex justify-between text-[11px] text-[#788078]">
                    <span>{pct}% reached</span>
                    <span>Remaining: {formatINR(remaining)}</span>
                  </div>
                </div>

                {/* AI Saving Estimate Banner */}
                <div className="p-2.5 rounded-lg bg-[#FAF9F5] border border-[#E8E8DF] text-xs text-[#26332C] flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3 text-[#315B43] shrink-0" />
                    <span className="text-[#788078] text-[11px]">Monthly Target:</span>
                  </div>
                  <span className="font-bold text-[#26332C] text-xs">{formatINR(monthlyRequired)}/mo</span>
                </div>

                <Button
                  onClick={() => handleAddFunds(g)}
                  variant="outline"
                  size="sm"
                  className="w-full border-[#E8E8DF] text-[#26332C] hover:bg-[#F6F5F0] text-xs h-8"
                >
                  <TrendingUp className="w-3 h-3 mr-1 text-[#438568]" /> Add Funds
                </Button>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="p-8 text-center bg-white rounded-xl border border-[#E8E8DF]">
          <Target className="w-8 h-8 text-[#B7C5B5] mx-auto mb-2" />
          <p className="text-xs font-semibold text-[#26332C]">No savings goals yet</p>
          <p className="text-[11px] text-[#788078] max-w-sm mx-auto mt-1 mb-3">
            Create milestone goals like Emergency Fund or Travel to calculate required monthly pacing.
          </p>
          <Button onClick={() => setIsOpen(true)} size="sm" className="bg-[#315B43] hover:bg-[#274935] text-white text-xs">
            Create First Goal
          </Button>
        </Card>
      )}
    </div>
  );
}
