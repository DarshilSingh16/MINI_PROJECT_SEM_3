import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sparkles,
  TrendingUp,
  Loader2,
  Calendar,
  Building,
} from "lucide-react";
import api from "@/lib/api";

const EXTRA_INCOME_PRESETS = [
  { label: "Freelance Gig", category: "Freelance", desc: "Freelance project delivery" },
  { label: "Bonus / Incentive", category: "Bonus", desc: "Performance bonus" },
  { label: "Investment / Dividend", category: "Investments", desc: "Stock/MF dividend payout" },
  { label: "Cashback / Refund", category: "Cashback", desc: "Card cashback / purchase refund" },
  { label: "Side Business", category: "Side Hustle", desc: "Product sales / consulting" },
  { label: "Gift / Family", category: "Gifts", desc: "Gift from family/friends" },
];

const PAYMENT_METHODS = [
  { value: "BANK", label: "Bank Transfer (NEFT/IMPS)" },
  { value: "UPI", label: "UPI (GPay/PhonePe)" },
  { value: "CASH", label: "Cash" },
  { value: "CC", label: "Cheque" },
];

interface AddIncomeModalProps {
  open?: boolean;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
  onSuccess?: () => void;
}

export default function AddIncomeModal({
  open,
  isOpen,
  onOpenChange,
  onClose,
  onSuccess,
}: AddIncomeModalProps) {
  const isModalOpen = Boolean(open ?? isOpen);

  const handleClose = () => {
    if (onOpenChange) onOpenChange(false);
    if (onClose) onClose();
  };

  const [incomeMode, setIncomeMode] = useState<"MONTHLY" | "EXTRA">("MONTHLY");

  // Monthly Income Fields
  const [monthlyAmount, setMonthlyAmount] = useState("");
  const [monthlySource, setMonthlySource] = useState("Job Salary");
  const [monthlyDate, setMonthlyDate] = useState(new Date().toISOString().split("T")[0]);
  const [monthlyMethod, setMonthlyMethod] = useState("BANK");
  const [setAsDefaultRecurring, setSetAsDefaultRecurring] = useState(true);

  // Extra Income Fields
  const [extraAmount, setExtraAmount] = useState("");
  const [extraSource, setExtraSource] = useState("");
  const [extraCategory, setExtraCategory] = useState("Freelance");
  const [extraDate, setExtraDate] = useState(new Date().toISOString().split("T")[0]);
  const [extraMethod, setExtraMethod] = useState("UPI");

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isModalOpen) {
      api.get("/auth/profile/").then((res) => {
        if (res.data?.monthly_income && Number(res.data.monthly_income) > 0) {
          setMonthlyAmount(String(res.data.monthly_income));
        }
      }).catch(() => {});
    }
  }, [isModalOpen]);

  const handlePresetSelect = (preset: typeof EXTRA_INCOME_PRESETS[0]) => {
    setExtraCategory(preset.category);
    setExtraSource(preset.desc);
  };

  const handleSubmitMonthly = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!monthlyAmount || isNaN(Number(monthlyAmount))) return;
    setSaving(true);
    try {
      const amountVal = Number(monthlyAmount);

      await api.post("/transactions/", {
        type: "IN",
        income_type: "MONTHLY",
        amount: amountVal,
        date: monthlyDate,
        payment_method: monthlyMethod,
        description: `Monthly Income: ${monthlySource}`,
      });

      if (setAsDefaultRecurring) {
        await api.patch("/auth/profile/", {
          monthly_income: amountVal,
        });
      }

      handleClose();
      if (onSuccess) onSuccess();
    } catch (err) {
      alert("Error recording monthly income. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitExtra = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!extraAmount || isNaN(Number(extraAmount))) return;
    setSaving(true);
    try {
      const amountVal = Number(extraAmount);

      await api.post("/transactions/", {
        type: "IN",
        income_type: "EXTRA",
        amount: amountVal,
        date: extraDate,
        payment_method: extraMethod,
        description: extraSource.trim() ? extraSource.trim() : `Extra Income: ${extraCategory}`,
      });

      setExtraAmount("");
      setExtraSource("");
      handleClose();
      if (onSuccess) onSuccess();
    } catch (err) {
      alert("Error recording extra income. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={isModalOpen} onOpenChange={(val) => { if (!val) handleClose(); }}>
      <DialogContent className="max-w-lg bg-white p-6 rounded-2xl border border-[#E8E8DF] shadow-xl">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#438568]/10 border border-[#438568]/20 text-[#438568] flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <DialogTitle className="text-base font-bold text-[#26332C]">
                Record Income
              </DialogTitle>
              <p className="text-xs text-[#788078]">
                Log recurring monthly salary or supplemental extra earnings
              </p>
            </div>
          </div>
        </DialogHeader>

        {/* Segmented Income Mode Selector */}
        <div className="grid grid-cols-2 gap-1.5 bg-[#F6F5F0] p-1 rounded-xl mt-3 border border-[#E8E8DF]">
          <button
            type="button"
            onClick={() => setIncomeMode("MONTHLY")}
            className={`flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-lg transition-all ${
              incomeMode === "MONTHLY"
                ? "bg-white text-[#315B43] shadow-2xs font-bold border border-[#E8E8DF]"
                : "text-[#788078] hover:text-[#26332C]"
            }`}
          >
            <Building className="w-3.5 h-3.5" />
            Monthly Salary / Base
          </button>

          <button
            type="button"
            onClick={() => setIncomeMode("EXTRA")}
            className={`flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-lg transition-all ${
              incomeMode === "EXTRA"
                ? "bg-white text-[#315B43] shadow-2xs font-bold border border-[#E8E8DF]"
                : "text-[#788078] hover:text-[#26332C]"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Extra / Variable Income
          </button>
        </div>

        {/* MODE 1: MONTHLY SALARY */}
        {incomeMode === "MONTHLY" && (
          <form onSubmit={handleSubmitMonthly} className="space-y-4 mt-3">
            <div className="p-3 bg-[#EBF0EA] border border-[#DEE6DC] rounded-xl text-xs text-[#315B43] leading-relaxed flex items-start gap-2.5">
              <Calendar className="w-4 h-4 text-[#438568] shrink-0 mt-0.5" />
              <span>
                <strong>Monthly Base Inflow:</strong> Sets your baseline monthly salary or regular earnings for budget allocations.
              </span>
            </div>

            {/* Monthly Amount */}
            <div className="space-y-1">
              <Label htmlFor="monthlyAmount" className="text-xs font-semibold text-[#26332C]">
                Monthly Net Salary (₹ INR)
              </Label>
              <div className="relative">
                <span className="pointer-events-none select-none absolute left-3 top-2 text-sm font-bold text-[#788078]">₹</span>
                <Input
                  id="monthlyAmount"
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. 75000"
                  value={monthlyAmount}
                  onChange={(e) => setMonthlyAmount(e.target.value)}
                  className="pl-7 h-9 text-sm font-bold text-[#26332C] rounded-lg border-[#E8E8DF]"
                />
              </div>
            </div>

            {/* Employer / Income Source */}
            <div className="space-y-1">
              <Label htmlFor="monthlySource" className="text-xs font-semibold text-[#26332C]">
                Employer / Income Source
              </Label>
              <Input
                id="monthlySource"
                placeholder="e.g. Tech Corp / Monthly Salary / Retainer"
                value={monthlySource}
                onChange={(e) => setMonthlySource(e.target.value)}
                className="h-9 text-xs rounded-lg border-[#E8E8DF]"
              />
            </div>

            {/* Date & Payment Method */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="monthlyDate" className="text-xs font-semibold text-[#26332C]">
                  Salary Credit Date
                </Label>
                <Input
                  id="monthlyDate"
                  type="date"
                  value={monthlyDate}
                  onChange={(e) => setMonthlyDate(e.target.value)}
                  className="h-9 text-xs rounded-lg border-[#E8E8DF]"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold text-[#26332C]">
                  Credited Via
                </Label>
                <select
                  value={monthlyMethod}
                  onChange={(e) => setMonthlyMethod(e.target.value)}
                  className="w-full h-9 rounded-lg border border-[#E8E8DF] bg-white px-3 py-1 text-xs text-[#26332C] focus:outline-none focus:border-[#315B43] focus:ring-1 focus:ring-[#315B43]"
                >
                  {PAYMENT_METHODS.map((pm) => (
                    <option key={pm.value} value={pm.value}>
                      {pm.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Checkbox: Save as recurring profile salary */}
            <label className="flex items-center gap-2 p-2.5 rounded-lg bg-[#F6F5F0] border border-[#E8E8DF] cursor-pointer text-xs text-[#26332C]">
              <input
                type="checkbox"
                checked={setAsDefaultRecurring}
                onChange={(e) => setSetAsDefaultRecurring(e.target.checked)}
                className="rounded border-[#E8E8DF] text-[#315B43] focus:ring-[#315B43] w-4 h-4 accent-[#315B43]"
              />
              <span className="font-medium">
                Set as default monthly baseline salary in user profile
              </span>
            </label>

            {/* Form Actions */}
            <div className="pt-2 flex justify-end gap-2 border-t border-[#E8E8DF]">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                className="text-xs h-9 px-4 border-[#E8E8DF]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving || !monthlyAmount}
                className="text-xs h-9 px-5 bg-[#315B43] text-white hover:bg-[#274935] font-semibold"
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : null}
                Save Monthly Income
              </Button>
            </div>
          </form>
        )}

        {/* MODE 2: EXTRA / VARIABLE INCOME */}
        {incomeMode === "EXTRA" && (
          <form onSubmit={handleSubmitExtra} className="space-y-4 mt-3">
            {/* Quick Presets */}
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-[#26332C]">
                Quick Select Source
              </Label>
              <div className="grid grid-cols-3 gap-1.5">
                {EXTRA_INCOME_PRESETS.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handlePresetSelect(p)}
                    className={`p-2 rounded-lg text-left border transition-all text-xs ${
                      extraCategory === p.category
                        ? "border-[#315B43] bg-[#EBF0EA] text-[#315B43] font-semibold shadow-2xs"
                        : "border-[#E8E8DF] bg-white text-[#788078] hover:border-[#879B83] hover:text-[#26332C]"
                    }`}
                  >
                    <div className="font-semibold truncate">{p.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Extra Amount */}
            <div className="space-y-1">
              <Label htmlFor="extraAmount" className="text-xs font-semibold text-[#26332C]">
                Extra Inflow Amount (₹ INR)
              </Label>
              <div className="relative">
                <span className="pointer-events-none select-none absolute left-3 top-2 text-sm font-bold text-[#788078]">₹</span>
                <Input
                  id="extraAmount"
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. 15000"
                  value={extraAmount}
                  onChange={(e) => setExtraAmount(e.target.value)}
                  className="pl-7 h-9 text-sm font-bold text-[#26332C] rounded-lg border-[#E8E8DF]"
                />
              </div>
            </div>

            {/* Extra Income Source / Description */}
            <div className="space-y-1">
              <Label htmlFor="extraSource" className="text-xs font-semibold text-[#26332C]">
                Description / Client / Note
              </Label>
              <Input
                id="extraSource"
                placeholder="e.g. Upwork UI redesign contract, Annual bonus, Mutual fund dividend"
                value={extraSource}
                onChange={(e) => setExtraSource(e.target.value)}
                className="h-9 text-xs rounded-lg border-[#E8E8DF]"
              />
            </div>

            {/* Date & Received Method */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="extraDate" className="text-xs font-semibold text-[#26332C]">
                  Received Date
                </Label>
                <Input
                  id="extraDate"
                  type="date"
                  value={extraDate}
                  onChange={(e) => setExtraDate(e.target.value)}
                  className="h-9 text-xs rounded-lg border-[#E8E8DF]"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold text-[#26332C]">
                  Received Via
                </Label>
                <select
                  value={extraMethod}
                  onChange={(e) => setExtraMethod(e.target.value)}
                  className="w-full h-9 rounded-lg border border-[#E8E8DF] bg-white px-3 py-1 text-xs text-[#26332C] focus:outline-none focus:border-[#315B43] focus:ring-1 focus:ring-[#315B43]"
                >
                  {PAYMENT_METHODS.map((pm) => (
                    <option key={pm.value} value={pm.value}>
                      {pm.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Form Actions */}
            <div className="pt-2 flex justify-end gap-2 border-t border-[#E8E8DF]">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                className="text-xs h-9 px-4 border-[#E8E8DF]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving || !extraAmount}
                className="text-xs h-9 px-5 bg-[#315B43] text-white hover:bg-[#274935] font-semibold"
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : null}
                Save Extra Income
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
