import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calculator, AlertCircle, PieChart as PieIcon } from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";

export default function EMICalculator() {
  const [loanAmount, setLoanAmount] = useState("500000");
  const [interestRate, setInterestRate] = useState("10.5");
  const [tenureYears, setTenureYears] = useState("5");

  const P = Math.max(0, Number(loanAmount) || 0);
  const annualRate = Math.max(0, Number(interestRate) || 0);
  const years = Math.max(1, Number(tenureYears) || 1);

  // EMI Formula: E = P * r * (1+r)^n / ((1+r)^n - 1)
  const monthlyRate = annualRate / 12 / 100;
  const n = years * 12;

  let emi = 0;
  if (monthlyRate > 0) {
    emi =
      (P * monthlyRate * Math.pow(1 + monthlyRate, n)) /
      (Math.pow(1 + monthlyRate, n) - 1);
  } else {
    emi = P / n;
  }

  const totalRepayment = emi * n;
  const totalInterest = Math.max(0, totalRepayment - P);
  const interestPercentage = totalRepayment > 0 ? Math.round((totalInterest / totalRepayment) * 100) : 0;

  const pieData = [
    { name: "Principal Loan Amount", value: Math.round(P), color: "#315B43" },
    { name: "Total Interest Cost", value: Math.round(totalInterest), color: "#C77C69" },
  ];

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
              <Calculator className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-[#26332C]">
              Loan EMI & Interest Cost Calculator
            </h3>
          </div>
          <p className="text-xs text-[#788078] mt-1">
            Calculate your monthly payment and understand how much extra money goes to the bank as interest.
          </p>
        </div>
        <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#EBF0EA] text-[#315B43] border border-[#D0DDD0] self-start sm:self-auto">
          Formula: EMI = P &middot; r &middot; (1+r)&#8319; / ((1+r)&#8319; - 1)
        </span>
      </div>

      {/* Input Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-[#26332C]">
            Loan Amount (₹)
          </Label>
          <Input
            type="number"
            value={loanAmount}
            onChange={(e) => setLoanAmount(e.target.value)}
            className="h-9 text-xs border-[#E8E8DF]"
            placeholder="500000"
          />
          <span className="text-[10px] text-[#788078]">Total borrowed principal</span>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-[#26332C]">
            Annual Interest Rate (% p.a.)
          </Label>
          <Input
            type="number"
            value={interestRate}
            onChange={(e) => setInterestRate(e.target.value)}
            className="h-9 text-xs border-[#E8E8DF]"
            placeholder="10.5"
          />
          <span className="text-[10px] text-[#788078]">e.g. 8.5% (Home), 11-14% (Personal)</span>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-[#26332C]">
            Tenure ({tenureYears} Years / {n} Months)
          </Label>
          <input
            type="range"
            min="1"
            max="30"
            value={tenureYears}
            onChange={(e) => setTenureYears(e.target.value)}
            className="w-full accent-[#315B43] mt-2"
          />
          <div className="flex justify-between text-[10px] text-[#788078]">
            <span>1 Year</span>
            <span className="font-bold text-[#315B43]">{tenureYears} Years</span>
            <span>30 Years</span>
          </div>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="p-4 bg-[#315B43] text-white rounded-xl shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#D0DDD0]">
            Monthly EMI Payment
          </span>
          <div className="text-2xl font-bold mt-1 text-white">
            {formatINR(emi)}
          </div>
          <div className="text-[11px] text-[#D0DDD0] mt-0.5">
            Deducted monthly for {n} months
          </div>
        </div>

        <div className="p-4 bg-[#FAF9F5] rounded-xl border border-[#E8E8DF]">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#C77C69]">
            Total Interest Payable
          </span>
          <div className="text-xl font-bold text-[#C77C69] mt-1">
            {formatINR(totalInterest)}
          </div>
          <div className="text-[11px] text-[#788078] mt-0.5">
            {interestPercentage}% of your total outflow is pure interest
          </div>
        </div>

        <div className="p-4 bg-[#FAF9F5] rounded-xl border border-[#E8E8DF]">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#788078]">
            Total Repayment (Principal + Interest)
          </span>
          <div className="text-xl font-bold text-[#26332C] mt-1">
            {formatINR(totalRepayment)}
          </div>
          <div className="text-[11px] text-[#788078] mt-0.5">
            Total money paid back to lender
          </div>
        </div>
      </div>

      {/* Principal vs Interest Visual Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center bg-[#FAF9F5] p-5 rounded-xl border border-[#E8E8DF]">
        <div className="md:col-span-5 h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={70}
                paddingAngle={4}
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(val: any) => formatINR(Number(val))} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="md:col-span-7 space-y-3">
          <h4 className="text-xs font-bold text-[#26332C] uppercase tracking-wider">
            Breakdown of Where Your Payments Go:
          </h4>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-2 bg-white rounded-lg border border-[#E8E8DF]">
              <span className="flex items-center gap-2 text-[#315B43] font-semibold">
                <span className="w-2.5 h-2.5 rounded-full bg-[#315B43]" /> Principal Amount:
              </span>
              <span className="font-bold text-[#26332C]">{formatINR(P)}</span>
            </div>

            <div className="flex items-center justify-between p-2 bg-white rounded-lg border border-[#E8E8DF]">
              <span className="flex items-center gap-2 text-[#C77C69] font-semibold">
                <span className="w-2.5 h-2.5 rounded-full bg-[#C77C69]" /> Bank Interest Fee:
              </span>
              <span className="font-bold text-[#C77C69]">{formatINR(totalInterest)}</span>
            </div>
          </div>

          <p className="text-[11px] text-[#788078] leading-relaxed">
            <strong>Financial Educator Tip:</strong> Making just one extra EMI payment every year or prepaying 5% of principal can reduce your total loan tenure and save tens of thousands in interest fees.
          </p>
        </div>
      </div>
    </Card>
  );
}
