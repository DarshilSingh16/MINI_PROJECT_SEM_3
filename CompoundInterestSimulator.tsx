import { useState, useId } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TrendingUp, Sparkles, AlertCircle } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

export default function CompoundInterestSimulator() {
  const [initialPrincipal, setInitialPrincipal] = useState("10000");
  const [monthlyContribution, setMonthlyContribution] = useState("5000");
  const [annualRate, setAnnualRate] = useState("12");
  const [years, setYears] = useState("15");
  const chartId = useId();

  const P = Math.max(0, Number(initialPrincipal) || 0);
  const PMT = Math.max(0, Number(monthlyContribution) || 0);
  const r = (Number(annualRate) || 0) / 100;
  const t = Math.max(1, Number(years) || 1);

  // Compound Interest Calculation (Monthly Compounding)
  const monthlyRate = r / 12;
  const totalMonths = t * 12;

  // Final Amount = P * (1 + r/12)^(12t) + PMT * [((1 + r/12)^(12t) - 1) / (r/12)]
  const futureValueOfLumpSum = P * Math.pow(1 + monthlyRate, totalMonths);
  const futureValueOfSIP =
    monthlyRate > 0
      ? PMT * ((Math.pow(1 + monthlyRate, totalMonths) - 1) / monthlyRate)
      : PMT * totalMonths;

  const totalAmount = futureValueOfLumpSum + futureValueOfSIP;
  const totalInvested = P + PMT * totalMonths;
  const totalInterestEarned = Math.max(0, totalAmount - totalInvested);

  // Generate Year-by-Year Growth Chart Data
  const chartData = [];
  for (let y = 1; y <= t; y++) {
    const m = y * 12;
    const lump = P * Math.pow(1 + monthlyRate, m);
    const sip =
      monthlyRate > 0
        ? PMT * ((Math.pow(1 + monthlyRate, m) - 1) / monthlyRate)
        : PMT * m;
    const currentTotal = lump + sip;
    const invested = P + PMT * m;
    const interest = Math.max(0, currentTotal - invested);

    chartData.push({
      year: `Yr ${y}`,
      "Principal Invested": Math.round(invested),
      "Interest Earned": Math.round(interest),
    });
  }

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
              <TrendingUp className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-[#26332C]">
              Compound Interest Simulator (SIP & Lumpsum)
            </h3>
          </div>
          <p className="text-xs text-[#788078] mt-1">
            Simulate how disciplined monthly SIP contributions and compounding returns grow your wealth over time.
          </p>
        </div>
        <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#EBF0EA] text-[#315B43] border border-[#D0DDD0] self-start sm:self-auto">
          Formula: A = P(1+r/n)^nt + PMT[((1+r/n)^nt - 1)/(r/n)]
        </span>
      </div>

      {/* Simulator Inputs Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-[#26332C]">
            Initial Investment (₹)
          </Label>
          <Input
            type="number"
            value={initialPrincipal}
            onChange={(e) => setInitialPrincipal(e.target.value)}
            className="h-9 text-xs border-[#E8E8DF]"
            placeholder="10000"
          />
          <span className="text-[10px] text-[#788078]">Starting lumpsum capital</span>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-[#26332C]">
            Monthly SIP Contribution (₹)
          </Label>
          <Input
            type="number"
            value={monthlyContribution}
            onChange={(e) => setMonthlyContribution(e.target.value)}
            className="h-9 text-xs border-[#E8E8DF]"
            placeholder="5000"
          />
          <span className="text-[10px] text-[#788078]">Added on the 1st of every month</span>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-[#26332C]">
            Expected Return (% p.a.)
          </Label>
          <Input
            type="number"
            value={annualRate}
            onChange={(e) => setAnnualRate(e.target.value)}
            className="h-9 text-xs border-[#E8E8DF]"
            placeholder="12"
          />
          <span className="text-[10px] text-[#788078]">e.g. 11-13% for Nifty 50 Index</span>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-[#26332C]">
            Duration ({years} Years)
          </Label>
          <input
            type="range"
            min="1"
            max="35"
            value={years}
            onChange={(e) => setYears(e.target.value)}
            className="w-full accent-[#315B43] mt-2"
          />
          <div className="flex justify-between text-[10px] text-[#788078]">
            <span>1 Year</span>
            <span className="font-bold text-[#315B43]">{years} Years</span>
            <span>35 Years</span>
          </div>
        </div>
      </div>

      {/* Projection Results Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="p-4 bg-[#FAF9F5] rounded-xl border border-[#E8E8DF]">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#788078]">
            Total Invested (Your Capital)
          </span>
          <div className="text-xl font-bold text-[#26332C] mt-1">
            {formatINR(totalInvested)}
          </div>
          <div className="text-[11px] text-[#788078] mt-0.5">
            {totalMonths} monthly contributions
          </div>
        </div>

        <div className="p-4 bg-[#FAF9F5] rounded-xl border border-[#E8E8DF]">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#D5A14C]">
            Total Estimated Wealth Gain
          </span>
          <div className="text-xl font-bold text-[#D5A14C] mt-1">
            {formatINR(totalInterestEarned)}
          </div>
          <div className="text-[11px] text-[#788078] mt-0.5">
            {totalInvested > 0 ? Math.round((totalInterestEarned / totalInvested) * 100) : 0}% gain on capital
          </div>
        </div>

        <div className="p-4 bg-[#315B43] text-white rounded-xl shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#D0DDD0]">
            Final Projected Corpus
          </span>
          <div className="text-2xl font-bold mt-1 text-white">
            {formatINR(totalAmount)}
          </div>
          <div className="text-[11px] text-[#D0DDD0] mt-0.5">
            After {years} years of compounding
          </div>
        </div>
      </div>

      {/* Growth Breakdown Chart */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-[#26332C]">Yearly Growth Snowball</span>
          <span className="text-[11px] text-[#788078]">Values in ₹ (INR)</span>
        </div>

        <div className="h-64 w-full bg-[#FAF9F5] p-3 rounded-xl border border-[#E8E8DF]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
              <XAxis dataKey="year" tick={{ fontSize: 10, fill: "#788078" }} />
              <YAxis
                tick={{ fontSize: 10, fill: "#788078" }}
                tickFormatter={(v) => (v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : `₹${v}`)}
              />
              <Tooltip
                formatter={(val: any) => formatINR(Number(val))}
                contentStyle={{
                  backgroundColor: "#FFFFFF",
                  border: "1px solid #E8E8DF",
                  borderRadius: "8px",
                  fontSize: "11px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
              <Bar dataKey="Principal Invested" stackId="a" fill="#879B83" radius={[0, 0, 0, 0]} />
              <Bar dataKey="Interest Earned" stackId="a" fill="#315B43" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Legal & Educational Disclaimer */}
      <div className="p-3 bg-[#FAF4E6] rounded-xl border border-[#F2E4C2] text-xs text-[#8A6318] flex items-start gap-2">
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#D5A14C]" />
        <span>
          <strong>Hypothetical Illustration:</strong> Investment returns are market-linked and not guaranteed. This calculator demonstrates the mathematical effect of compounding over extended time horizons.
        </span>
      </div>
    </Card>
  );
}
