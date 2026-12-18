import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sliders, CheckCircle2, Info } from "lucide-react";

export default function BudgetSimulator503020() {
  const [monthlyIncome, setMonthlyIncome] = useState("45000");
  const [needsPct, setNeedsPct] = useState(50);
  const [wantsPct, setWantsPct] = useState(30);

  const income = Math.max(0, Number(monthlyIncome) || 0);

  // Savings is whatever remains to reach 100%
  const savingsPct = Math.max(0, 100 - needsPct - wantsPct);

  const needsAmount = (income * needsPct) / 100;
  const wantsAmount = (income * wantsPct) / 100;
  const savingsAmount = (income * savingsPct) / 100;

  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const handleResetStandard = () => {
    setNeedsPct(50);
    setWantsPct(30);
  };

  const handleSetMetroProfile = () => {
    setNeedsPct(60);
    setWantsPct(20);
  };

  return (
    <Card className="p-6 bg-white border border-[#E8E8DF] rounded-2xl shadow-2xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E8E8DF] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#EBF0EA] text-[#315B43] flex items-center justify-center">
              <Sliders className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-[#26332C]">
              50/30/20 Budget Allocator & Simulator
            </h3>
          </div>
          <p className="text-xs text-[#788078] mt-1">
            Simulate your income allocation across Needs, Wants, and Savings, and adapt the framework to your life stage.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetStandard}
            className="text-xs font-semibold px-2.5 py-1 rounded-md border border-[#E8E8DF] bg-[#F6F5F0] hover:bg-white text-[#26332C]"
          >
            Standard (50/30/20)
          </button>
          <button
            type="button"
            onClick={handleSetMetroProfile}
            className="text-xs font-semibold px-2.5 py-1 rounded-md border border-[#E8E8DF] bg-[#F6F5F0] hover:bg-white text-[#315B43]"
          >
            Metro Rent (60/20/20)
          </button>
        </div>
      </div>

      {/* Income Input */}
      <div className="max-w-xs space-y-1.5">
        <Label className="text-xs font-semibold text-[#26332C]">
          Your Monthly Take-Home Income (₹)
        </Label>
        <Input
          type="number"
          value={monthlyIncome}
          onChange={(e) => setMonthlyIncome(e.target.value)}
          className="h-9 text-xs border-[#E8E8DF]"
          placeholder="45000"
        />
        <span className="text-[10px] text-[#788078]">Net post-tax salary or monthly stipend</span>
      </div>

      {/* Interactive Allocation Sliders */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Needs Slider */}
        <div className="p-4 bg-[#FAF9F5] rounded-xl border border-[#E8E8DF] space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-[#315B43] flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#315B43]" /> Needs (Essential)
            </span>
            <span className="text-xs font-bold text-[#315B43]">{needsPct}%</span>
          </div>

          <input
            type="range"
            min="30"
            max="80"
            value={needsPct}
            onChange={(e) => setNeedsPct(Number(e.target.value))}
            className="w-full accent-[#315B43]"
          />

          <div className="pt-1">
            <div className="text-xl font-bold text-[#26332C]">{formatINR(needsAmount)}</div>
            <div className="text-[11px] text-[#788078] mt-0.5">
              Rent, food groceries, utilities, transit
            </div>
          </div>
        </div>

        {/* Wants Slider */}
        <div className="p-4 bg-[#FAF9F5] rounded-xl border border-[#E8E8DF] space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-[#C77C69] flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C77C69]" /> Wants (Lifestyle)
            </span>
            <span className="text-xs font-bold text-[#C77C69]">{wantsPct}%</span>
          </div>

          <input
            type="range"
            min="10"
            max="50"
            value={wantsPct}
            onChange={(e) => setWantsPct(Number(e.target.value))}
            className="w-full accent-[#C77C69]"
          />

          <div className="pt-1">
            <div className="text-xl font-bold text-[#26332C]">{formatINR(wantsAmount)}</div>
            <div className="text-[11px] text-[#788078] mt-0.5">
              Dining out, shopping, OTT, weekend trips
            </div>
          </div>
        </div>

        {/* Savings & Investments */}
        <div className="p-4 bg-[#315B43] text-white rounded-xl space-y-3 shadow-2xs">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-[#D0DDD0] flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D5A14C]" /> Savings & SIPs
            </span>
            <span className="text-xs font-bold text-white">{savingsPct}%</span>
          </div>

          <div className="h-2 w-full bg-white/20 rounded-full overflow-hidden">
            <div style={{ width: `${savingsPct}%` }} className="h-full bg-[#D5A14C]" />
          </div>

          <div className="pt-1">
            <div className="text-xl font-bold text-white">{formatINR(savingsAmount)}</div>
            <div className="text-[11px] text-[#D0DDD0] mt-0.5">
              Emergency buffer, Index funds, PPF
            </div>
          </div>
        </div>
      </div>

      {/* Visual Allocation Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-[#26332C]">Full Income Distribution</span>
          <span className="text-[11px] text-[#788078]">Total: 100% of {formatINR(income)}</span>
        </div>

        <div className="w-full h-4 bg-[#F0F0EB] rounded-full overflow-hidden flex shadow-inner">
          <div style={{ width: `${needsPct}%` }} className="bg-[#315B43] transition-all" />
          <div style={{ width: `${wantsPct}%` }} className="bg-[#C77C69] transition-all" />
          <div style={{ width: `${savingsPct}%` }} className="bg-[#D5A14C] transition-all" />
        </div>
      </div>

      {/* Framework Education Note */}
      <div className="p-4 bg-[#FAF9F5] rounded-xl border border-[#E8E8DF] space-y-1 text-xs text-[#26332C]">
        <div className="font-bold text-[#26332C] flex items-center gap-1.5">
          <Info className="w-4 h-4 text-[#315B43]" /> Framework Philosophy:
        </div>
        <p className="text-[#525E57] leading-relaxed">
          The 50/30/20 rule is a guiding baseline, not an absolute law. If you are a college student living in a hostel with low living costs, you may save 40%. If you are a fresher in Bengaluru or Mumbai with high rent, your Needs may reach 60%. The core principle is always keeping discretionary wants contained and securing consistent monthly savings.
        </p>
      </div>
    </Card>
  );
}
