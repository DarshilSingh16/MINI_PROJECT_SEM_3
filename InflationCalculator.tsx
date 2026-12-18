import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Flame, AlertTriangle, ArrowRight, ShieldAlert } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

export default function InflationCalculator() {
  const [currentAmount, setCurrentAmount] = useState("50000");
  const [inflationRate, setInflationRate] = useState("6");
  const [years, setYears] = useState("10");

  const C = Math.max(0, Number(currentAmount) || 0);
  const r = (Number(inflationRate) || 0) / 100;
  const y = Math.max(1, Number(years) || 1);

  // Future cost to buy today's basket: C * (1 + r)^y
  const futureCost = C * Math.pow(1 + r, y);

  // Purchasing power of idle cash: C / (1 + r)^y
  const purchasingPower = C / Math.pow(1 + r, y);
  const lossInPurchasingPower = Math.max(0, C - purchasingPower);
  const lossPercentage = C > 0 ? Math.round((lossInPurchasingPower / C) * 100) : 0;

  // Yearly data for chart
  const chartData = [];
  for (let i = 0; i <= y; i++) {
    const cost = C * Math.pow(1 + r, i);
    const power = C / Math.pow(1 + r, i);
    chartData.push({
      year: i === 0 ? "Today" : `Yr ${i}`,
      "Future Cost of Same Goods": Math.round(cost),
      "Purchasing Power of Idle ₹": Math.round(power),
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
            <div className="w-8 h-8 rounded-lg bg-[#FAF4E6] text-[#D5A14C] flex items-center justify-center">
              <Flame className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-[#26332C]">
              Inflation & Purchasing Power Calculator
            </h3>
          </div>
          <p className="text-xs text-[#788078] mt-1">
            Discover how inflation silently erodes the real value of uninvested cash over time.
          </p>
        </div>
        <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#FAF4E6] text-[#D5A14C] border border-[#F2E4C2] self-start sm:self-auto">
          Purchasing Power = Amount / (1 + rate)^years
        </span>
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-[#26332C]">
            Today's Amount (₹)
          </Label>
          <Input
            type="number"
            value={currentAmount}
            onChange={(e) => setCurrentAmount(e.target.value)}
            className="h-9 text-xs border-[#E8E8DF]"
            placeholder="50000"
          />
          <span className="text-[10px] text-[#788078]">Current monthly expense or savings</span>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-[#26332C]">
            Annual Inflation Rate (%)
          </Label>
          <Input
            type="number"
            value={inflationRate}
            onChange={(e) => setInflationRate(e.target.value)}
            className="h-9 text-xs border-[#E8E8DF]"
            placeholder="6"
          />
          <span className="text-[10px] text-[#788078]">Average Indian CPI inflation: 5% - 7%</span>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-[#26332C]">
            Time Horizon ({years} Years)
          </Label>
          <input
            type="range"
            min="1"
            max="30"
            value={years}
            onChange={(e) => setYears(e.target.value)}
            className="w-full accent-[#D5A14C] mt-2"
          />
          <div className="flex justify-between text-[10px] text-[#788078]">
            <span>1 Year</span>
            <span className="font-bold text-[#D5A14C]">{years} Years</span>
            <span>30 Years</span>
          </div>
        </div>
      </div>

      {/* Result Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="p-4 bg-[#FAF9F5] rounded-xl border border-[#E8E8DF]">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#788078]">
            Today's Purchasing Power
          </span>
          <div className="text-xl font-bold text-[#26332C] mt-1">
            {formatINR(C)}
          </div>
          <div className="text-[11px] text-[#788078] mt-0.5">Base value of goods today</div>
        </div>

        <div className="p-4 bg-[#FDF2F0] rounded-xl border border-[#F5C2B8]">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#C77C69]">
            Future Cost of Same Goods
          </span>
          <div className="text-xl font-bold text-[#C77C69] mt-1">
            {formatINR(futureCost)}
          </div>
          <div className="text-[11px] text-[#A63D2E] mt-0.5">
            +{(futureCost - C > 0 ? ((futureCost - C) / C) * 100 : 0).toFixed(0)}% price increase
          </div>
        </div>

        <div className="p-4 bg-[#FAF9F5] rounded-xl border border-[#E8E8DF]">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#788078]">
            Real Value if Left in Cash
          </span>
          <div className="text-xl font-bold text-[#26332C] mt-1">
            {formatINR(purchasingPower)}
          </div>
          <div className="text-[11px] text-[#C77C69] mt-0.5 font-medium">
            Loss of {lossPercentage}% real purchasing power
          </div>
        </div>
      </div>

      {/* Visual Chart */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-[#26332C]">Cost of Living vs. Idle Cash Value</span>
          <span className="text-[11px] text-[#788078]">Over {years} Years</span>
        </div>

        <div className="h-64 w-full bg-[#FAF9F5] p-3 rounded-xl border border-[#E8E8DF]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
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
              <Line
                type="monotone"
                dataKey="Future Cost of Same Goods"
                stroke="#C77C69"
                strokeWidth={2.5}
                dot={{ r: 3 }}
              />
              <Line
                type="monotone"
                dataKey="Purchasing Power of Idle ₹"
                stroke="#788078"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Educational Explanation Box */}
      <div className="p-4 bg-[#FAF9F5] rounded-xl border border-[#E8E8DF] space-y-1.5 text-xs text-[#26332C]">
        <div className="font-bold text-[#26332C] flex items-center gap-1.5">
          <ShieldAlert className="w-4 h-4 text-[#C77C69]" /> Why Keeping All Savings Idle Destroys Wealth:
        </div>
        <p className="text-[#525E57] leading-relaxed">
          When money sits in a standard savings account earning 3% while inflation runs at 6%, you are effectively losing 3% of purchasing power every year. While emergency funds should stay liquid, long-term wealth must be invested in assets that outpace inflation (Index Funds, Mutual Funds, PPF).
        </p>
      </div>
    </Card>
  );
}
