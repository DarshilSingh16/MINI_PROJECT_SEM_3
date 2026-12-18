import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShieldCheck, Calendar, ArrowRight, CheckCircle2 } from "lucide-react";

export default function EmergencyFundCalculator() {
  const [essentialExpenses, setEssentialExpenses] = useState("20000");
  const [currentSavings, setCurrentSavings] = useState("15000");
  const [monthlyContribution, setMonthlyContribution] = useState("4000");

  const E = Math.max(0, Number(essentialExpenses) || 0);
  const current = Math.max(0, Number(currentSavings) || 0);
  const monthly = Math.max(1, Number(monthlyContribution) || 1);

  // Targets
  const target3Months = E * 3;
  const target6Months = E * 6;
  const target9Months = E * 9;

  // Months to reach targets
  const remaining3 = Math.max(0, target3Months - current);
  const monthsTo3 = Math.ceil(remaining3 / monthly);

  const remaining6 = Math.max(0, target6Months - current);
  const monthsTo6 = Math.ceil(remaining6 / monthly);

  const remaining9 = Math.max(0, target9Months - current);
  const monthsTo9 = Math.ceil(remaining9 / monthly);

  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  return (
    <Card className="p-6 bg-white border border-[#E8E8DF] rounded-2xl shadow-2xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E8E8DF] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#EBF0EA] text-[#315B43] flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-[#26332C]">
              Emergency Fund Sizing & Milestone Calculator
            </h3>
          </div>
          <p className="text-xs text-[#788078] mt-1">
            Determine exactly how much liquid cash you need to survive 3, 6, or 9 months of unforeseen emergencies.
          </p>
        </div>
        <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#EBF0EA] text-[#315B43] border border-[#D0DDD0] self-start sm:self-auto">
          Baseline Target = 3 to 6 Months of Mandatory Needs
        </span>
      </div>

      {/* Input Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-[#26332C]">
            Monthly Essential Expenses (₹)
          </Label>
          <Input
            type="number"
            value={essentialExpenses}
            onChange={(e) => setEssentialExpenses(e.target.value)}
            className="h-9 text-xs border-[#E8E8DF]"
            placeholder="20000"
          />
          <span className="text-[10px] text-[#788078]">Rent, food groceries, utilities, transit</span>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-[#26332C]">
            Currently Saved for Emergency (₹)
          </Label>
          <Input
            type="number"
            value={currentSavings}
            onChange={(e) => setCurrentSavings(e.target.value)}
            className="h-9 text-xs border-[#E8E8DF]"
            placeholder="15000"
          />
          <span className="text-[10px] text-[#788078]">Liquid cash already set aside</span>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-[#26332C]">
            Monthly Contribution (₹)
          </Label>
          <Input
            type="number"
            value={monthlyContribution}
            onChange={(e) => setMonthlyContribution(e.target.value)}
            className="h-9 text-xs border-[#E8E8DF]"
            placeholder="4000"
          />
          <span className="text-[10px] text-[#788078]">Amount you can deposit each month</span>
        </div>
      </div>

      {/* Three Milestone Tiers */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Tier 1: 3 Months */}
        <div className="p-4 bg-[#FAF9F5] rounded-xl border border-[#E8E8DF] space-y-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#315B43]">
                Tier 1: Starter Shield
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#EBF0EA] text-[#315B43]">
                3 Months
              </span>
            </div>
            <div className="text-xl font-bold text-[#26332C] mt-1.5">
              {formatINR(target3Months)}
            </div>
            <p className="text-[11px] text-[#788078] mt-1 leading-relaxed">
              Recommended minimum for entry-level professionals with family support.
            </p>
          </div>

          <div className="pt-3 border-t border-[#E8E8DF] flex items-center justify-between text-xs">
            <span className="text-[#788078] flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#315B43]" /> Timeline:
            </span>
            <span className="font-bold text-[#315B43]">
              {monthsTo3 <= 0 ? "Achieved! ✓" : `${monthsTo3} Months`}
            </span>
          </div>
        </div>

        {/* Tier 2: 6 Months */}
        <div className="p-4 bg-[#315B43] text-white rounded-xl shadow-2xs space-y-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#D0DDD0]">
                Tier 2: Full Independence
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/20 text-white">
                6 Months (Gold Standard)
              </span>
            </div>
            <div className="text-xl font-bold text-white mt-1.5">
              {formatINR(target6Months)}
            </div>
            <p className="text-[11px] text-[#D0DDD0] mt-1 leading-relaxed">
              Standard buffer for salaried individuals and families.
            </p>
          </div>

          <div className="pt-3 border-t border-white/20 flex items-center justify-between text-xs">
            <span className="text-[#D0DDD0] flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> Timeline:
            </span>
            <span className="font-bold text-white">
              {monthsTo6 <= 0 ? "Achieved! ✓" : `${monthsTo6} Months`}
            </span>
          </div>
        </div>

        {/* Tier 3: 9 Months */}
        <div className="p-4 bg-[#FAF9F5] rounded-xl border border-[#E8E8DF] space-y-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#D5A14C]">
                Tier 3: Freelancer Shield
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FAF4E6] text-[#D5A14C]">
                9 Months
              </span>
            </div>
            <div className="text-xl font-bold text-[#26332C] mt-1.5">
              {formatINR(target9Months)}
            </div>
            <p className="text-[11px] text-[#788078] mt-1 leading-relaxed">
              Ideal for gig workers, freelancers, or single-earner households with volatile income.
            </p>
          </div>

          <div className="pt-3 border-t border-[#E8E8DF] flex items-center justify-between text-xs">
            <span className="text-[#788078] flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#D5A14C]" /> Timeline:
            </span>
            <span className="font-bold text-[#D5A14C]">
              {monthsTo9 <= 0 ? "Achieved! ✓" : `${monthsTo9} Months`}
            </span>
          </div>
        </div>
      </div>

      {/* Where to Keep Your Emergency Fund */}
      <div className="p-4 bg-[#FAF9F5] rounded-xl border border-[#E8E8DF] space-y-2 text-xs">
        <h4 className="font-bold text-[#26332C]">Where Should You Park Your Emergency Fund?</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-[#525E57]">
          <div className="p-3 bg-white rounded-lg border border-[#E8E8DF]">
            <span className="font-bold text-[#315B43]">50% in Liquid Savings Bank Account:</span>
            <p className="mt-0.5 text-[11px] leading-relaxed">
              Immediate UPI and ATM debit card access within seconds for unexpected medical or vehicle repairs.
            </p>
          </div>
          <div className="p-3 bg-white rounded-lg border border-[#E8E8DF]">
            <span className="font-bold text-[#315B43]">50% in Auto-Sweep Fixed Deposit (FD):</span>
            <p className="mt-0.5 text-[11px] leading-relaxed">
              Earns 6.5% - 7.5% interest while remaining free of stock market crash risk, liquidable instantly via mobile banking.
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
