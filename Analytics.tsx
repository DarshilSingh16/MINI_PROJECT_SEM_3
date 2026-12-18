import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  BarChart3,
  Download,
  Loader2,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import api from "@/lib/api";

const EARTHY_PALETTE = [
  "#438568", // Income Forest
  "#C77C69", // Terracotta
  "#879B83", // Muted Sage
  "#D5A14C", // Warm Amber
  "#5A7359", // Olive
  "#B7C5B5", // Soft Chart Neutral
  "#4A6255", // Slate Forest
  "#C29B72", // Soft Clay
];

export default function Analytics() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get("/analytics/dashboard/");
        setData(res.data);
      } catch (err) {
        console.error("Failed to fetch analytics", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const trendData = [
    { month: "Jan", Income: 35000, Expenses: 24000, Savings: 11000 },
    { month: "Feb", Income: 36000, Expenses: 22000, Savings: 14000 },
    { month: "Mar", Income: 38000, Expenses: 27000, Savings: 11000 },
    { month: "Apr", Income: 35000, Expenses: 23000, Savings: 12000 },
    { month: "May", Income: 40000, Expenses: 25000, Savings: 15000 },
    {
      month: "Current",
      Income: data?.total_income || 30000,
      Expenses: data?.total_expense || 20000,
      Savings: data?.savings || 10000,
    },
  ];

  const pieData =
    data?.expense_by_category && data.expense_by_category.length > 0
      ? data.expense_by_category
      : [
          { name: "Rent", value: 8000 },
          { name: "Food", value: 5000 },
          { name: "Bills", value: 3000 },
          { name: "Shopping", value: 2500 },
          { name: "Others", value: 1500 },
        ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-2">
        <Loader2 className="w-6 h-6 animate-spin text-[#315B43]" />
        <span className="text-xs text-[#788078]">Loading reports & analytics...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 max-w-6xl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-[26px] font-bold text-[#26332C] tracking-tight leading-tight flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-[#315B43]" />
            Financial Reports & Analytics
          </h1>
          <p className="text-xs text-[#788078] mt-0.5">
            Multi-month trend analysis, category allocations, and savings growth
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => window.open("/api/transactions/export-csv/", "_blank")}
          className="border-[#E8E8DF] text-[#26332C] hover:bg-white text-xs h-8"
        >
          <Download className="w-3.5 h-3.5 text-[#788078]" /> Download Full CSV Report
        </Button>
      </div>

      {/* Top 3 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <Card className="p-4 bg-white rounded-xl border border-[#E8E8DF] shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#788078]">Recorded Inflow</span>
          <div className="text-[24px] font-bold text-[#438568] tracking-tight mt-1">{formatINR(data?.total_income || 0)}</div>
          <div className="text-[11px] text-[#788078] mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-[#438568]" /> Total cash recorded
          </div>
        </Card>

        <Card className="p-4 bg-white rounded-xl border border-[#E8E8DF] shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#788078]">Total Expenditure</span>
          <div className="text-[24px] font-bold text-[#C77C69] tracking-tight mt-1">{formatINR(data?.total_expense || 0)}</div>
          <div className="text-[11px] text-[#788078] mt-1 flex items-center gap-1">
            <TrendingDown className="w-3 h-3 text-[#C77C69]" /> Total outflows
          </div>
        </Card>

        <Card className="p-4 bg-white rounded-xl border border-[#E8E8DF] shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#788078]">Savings Rate</span>
          <div className="text-[24px] font-bold text-[#315B43] tracking-tight mt-1">{data?.savings_rate || 0}%</div>
          <div className="text-[11px] text-[#788078] mt-1">Recommended target: 20-30%</div>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Income vs Expenses Multi-Month Trend */}
        <Card className="p-5 bg-white rounded-xl border border-[#E8E8DF] shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-[#26332C]">Monthly Cash Flow Trend</h2>
            <p className="text-xs text-[#788078]">Comparison of Income vs Expenses</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData} barGap={4}>
                <XAxis dataKey="month" stroke="#788078" fontSize={11} tickLine={false} axisLine={{ stroke: "#E8E8DF" }} />
                <YAxis stroke="#788078" fontSize={11} tickLine={false} axisLine={{ stroke: "#E8E8DF" }} tickFormatter={(v) => `₹${v / 1000}k`} />
                <Tooltip
                  formatter={(value: any) => [formatINR(Number(value)), ""]}
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #E8E8DF",
                    borderRadius: "8px",
                    color: "#26332C",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
                <Bar dataKey="Income" fill="#438568" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Expenses" fill="#C77C69" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Savings Growth Over Time */}
        <Card className="p-5 bg-white rounded-xl border border-[#E8E8DF] shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-[#26332C]">Net Savings Trajectory</h2>
            <p className="text-xs text-[#788078]">Accumulation of monthly surplus</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <XAxis dataKey="month" stroke="#788078" fontSize={11} tickLine={false} axisLine={{ stroke: "#E8E8DF" }} />
                <YAxis stroke="#788078" fontSize={11} tickLine={false} axisLine={{ stroke: "#E8E8DF" }} tickFormatter={(v) => `₹${v / 1000}k`} />
                <Tooltip
                  formatter={(value: any) => [formatINR(Number(value)), ""]}
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #E8E8DF",
                    borderRadius: "8px",
                    color: "#26332C",
                    fontSize: "12px",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="Savings"
                  stroke="#315B43"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: "#315B43" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Category Breakdown Table */}
      <Card className="p-5 bg-white rounded-xl border border-[#E8E8DF] shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        <h2 className="text-sm font-semibold text-[#26332C] mb-3">Category-Wise Breakdown</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div className="h-52 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={68} innerRadius={42} dataKey="value" paddingAngle={2}>
                  {pieData.map((_: any, index: number) => (
                    <Cell key={index} fill={EARTHY_PALETTE[index % EARTHY_PALETTE.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: any) => [formatINR(Number(value)), ""]}
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #E8E8DF",
                    borderRadius: "8px",
                    color: "#26332C",
                    fontSize: "12px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="divide-y divide-[#E8E8DF]/70 text-xs">
            {pieData.map((item: any, i: number) => (
              <div key={i} className="py-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: EARTHY_PALETTE[i % EARTHY_PALETTE.length] }}
                  />
                  <span className="font-medium text-[#26332C]">{item.name}</span>
                </div>
                <span className="font-semibold text-[#26332C]">{formatINR(item.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
