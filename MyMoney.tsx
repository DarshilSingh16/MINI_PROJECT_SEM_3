import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Wallet,
  Plus,
  Download,
  Search,
  Trash2,
  Filter,
  Loader2,
  Tag,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  Sparkles,
  Building,
  Coins,
  CheckCircle2,
  Info,
  Layers,
  PieChart,
} from "lucide-react";
import api from "@/lib/api";
import AddTransactionModal from "@/components/AddTransactionModal";
import AddIncomeModal from "@/components/AddIncomeModal";

export default function MyMoney() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"ALL" | "INCOME" | "EXPENSE">("ALL");
  const [classificationFilter, setClassificationFilter] = useState<string>("ALL");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [isAddIncomeOpen, setIsAddIncomeOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  const fetchTransactions = async () => {
    try {
      const res = await api.get("/transactions/");
      setTransactions(res.data?.results || res.data || []);
    } catch (err) {
      console.error("Failed to load transactions", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await api.get("/categories/");
      setCategories(res.data?.results || res.data || []);
    } catch (err) {
      console.error("Failed to load categories", err);
    }
  };

  useEffect(() => {
    fetchTransactions();
    fetchCategories();
  }, []);

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to remove this transaction?")) return;
    try {
      await api.delete(`/transactions/${id}/`);
      setTransactions((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      alert("Failed to delete transaction.");
    }
  };

  const handleUpdateClassification = async (id: number, newClass: "NEEDS" | "WANTS" | "SAVINGS") => {
    try {
      const res = await api.patch(`/transactions/${id}/`, { expense_classification: newClass });
      setTransactions((prev) => prev.map((t) => (t.id === id ? { ...t, ...res.data } : t)));
    } catch (err) {
      alert("Failed to update classification.");
    }
  };

  const handleExportCSV = async () => {
    setExporting(true);
    try {
      const res = await api.get("/transactions/export-csv/", { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `SpendWise_MyMoney_${new Date().toISOString().split("T")[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert("Failed to export CSV. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  // Calculations for Overview
  const totalInflow = transactions
    .filter((t) => t.type === "IN")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const salaryInflow = transactions
    .filter((t) => t.type === "IN" && t.income_type === "MONTHLY")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const extraInflow = transactions
    .filter((t) => t.type === "IN" && t.income_type === "EXTRA")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const totalOutflow = transactions
    .filter((t) => t.type === "EX")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const needsSum = transactions
    .filter((t) => t.type === "EX" && (t.expense_classification === "NEEDS" || (!t.expense_classification && ["food", "rent", "bills", "healthcare", "education", "transportation"].includes((t.category_name || "").toLowerCase()))))
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const wantsSum = transactions
    .filter((t) => t.type === "EX" && (t.expense_classification === "WANTS" || (!t.expense_classification && ["shopping", "entertainment", "dining", "others"].includes((t.category_name || "").toLowerCase()))))
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const savingsSum = totalInflow - totalOutflow;

  // Filtered list
  const filteredTransactions = transactions.filter((t) => {
    // Type tab
    if (activeTab === "INCOME" && t.type !== "IN") return false;
    if (activeTab === "EXPENSE" && t.type !== "EX") return false;

    // Classification filter (for expenses)
    if (classificationFilter !== "ALL" && t.type === "EX") {
      const cls = t.expense_classification || (["food", "rent", "bills", "healthcare", "education", "transportation"].includes((t.category_name || "").toLowerCase()) ? "NEEDS" : "WANTS");
      if (cls !== classificationFilter) return false;
    }

    // Category filter
    if (selectedCategory !== "ALL" && String(t.category) !== selectedCategory) {
      return false;
    }

    // Search query
    if (search.trim()) {
      const query = search.toLowerCase();
      const descMatch = (t.description || "").toLowerCase().includes(query);
      const catMatch = (t.category_name || "").toLowerCase().includes(query);
      if (!descMatch && !catMatch) return false;
    }

    return true;
  });

  return (
    <div className="space-y-6 pb-12 max-w-7xl">
      {/* Page Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-[#E8E8DF]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl md:text-[28px] font-bold text-[#26332C] tracking-tight">
              My Money: Inflow, Outflow & Habit Classification
            </h1>
          </div>
          <p className="text-xs text-[#788078] mt-1">
            Track income sources, record expenditures, and categorize every rupee into Needs, Wants, and Savings.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            disabled={exporting}
            className="border-[#E8E8DF] text-[#26332C] hover:bg-[#F0F0EB] text-xs h-9 font-medium"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            {exporting ? "Exporting..." : "Export CSV"}
          </Button>

          <Button
            onClick={() => setIsAddIncomeOpen(true)}
            size="sm"
            className="bg-[#315B43] hover:bg-[#254834] text-white text-xs h-9 px-3.5 font-medium shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            Add Income
          </Button>

          <Button
            onClick={() => setIsAddExpenseOpen(true)}
            size="sm"
            className="bg-[#C77C69] hover:bg-[#B36855] text-white text-xs h-9 px-3.5 font-medium shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            Record Expense
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Card className="p-4 bg-white border border-[#E8E8DF] rounded-xl shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#788078]">
              Total Inflow
            </span>
            <div className="w-7 h-7 rounded-lg bg-[#EBF0EA] text-[#315B43] flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-bold text-[#26332C] mt-2">
            {formatINR(totalInflow)}
          </div>
          <div className="text-[11px] text-[#788078] mt-1 flex justify-between">
            <span>Base: {formatINR(salaryInflow)}</span>
            <span>Extra: {formatINR(extraInflow)}</span>
          </div>
        </Card>

        <Card className="p-4 bg-white border border-[#E8E8DF] rounded-xl shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#788078]">
              Total Outflow
            </span>
            <div className="w-7 h-7 rounded-lg bg-[#FBEBE8] text-[#C77C69] flex items-center justify-center">
              <ArrowDownRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-bold text-[#26332C] mt-2">
            {formatINR(totalOutflow)}
          </div>
          <div className="text-[11px] text-[#788078] mt-1">
            {transactions.filter((t) => t.type === "EX").length} expense records
          </div>
        </Card>

        <Card className="p-4 bg-white border border-[#E8E8DF] rounded-xl shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#315B43]">
              Needs (Essential)
            </span>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#EBF0EA] text-[#315B43]">
              Target: &le;50%
            </span>
          </div>
          <div className="text-xl font-bold text-[#26332C] mt-2">
            {formatINR(needsSum)}
          </div>
          <div className="text-[11px] text-[#788078] mt-1">
            {totalOutflow > 0 ? Math.round((needsSum / totalOutflow) * 100) : 0}% of expenses
          </div>
        </Card>

        <Card className="p-4 bg-white border border-[#E8E8DF] rounded-xl shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#C77C69]">
              Wants (Discretionary)
            </span>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FBEBE8] text-[#C77C69]">
              Target: &le;30%
            </span>
          </div>
          <div className="text-xl font-bold text-[#26332C] mt-2">
            {formatINR(wantsSum)}
          </div>
          <div className="text-[11px] text-[#788078] mt-1">
            {totalOutflow > 0 ? Math.round((wantsSum / totalOutflow) * 100) : 0}% of expenses
          </div>
        </Card>
      </div>

      {/* Educational Banner: 50/30/20 Classification */}
      <Card className="p-4 bg-[#FAF9F5] border border-[#E8E8DF] rounded-xl flex items-start gap-3">
        <Info className="w-5 h-5 text-[#315B43] shrink-0 mt-0.5" />
        <div className="text-xs text-[#26332C] space-y-1">
          <span className="font-bold">Understanding Needs vs. Wants in Personal Finance:</span>
          <p className="text-[#525E57] leading-relaxed">
            <strong>Needs (50%):</strong> Non-negotiable essentials to survive and work (Rent, groceries, utility bills, health expenses, basic transit).<br />
            <strong>Wants (30%):</strong> Things that bring joy but are optional (Restaurant meals, online shopping, weekend trips, gaming subscriptions).<br />
            <strong>Savings & Investments (20%):</strong> Paying your future self first (Emergency fund deposits, Index fund SIPs, PPF).
          </p>
        </div>
      </Card>

      {/* Main Ledger Table & Filters */}
      <Card className="bg-white border border-[#E8E8DF] rounded-xl shadow-2xs overflow-hidden">
        {/* Filter Controls Bar */}
        <div className="p-4 border-b border-[#E8E8DF] space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* View Tabs */}
            <div className="flex items-center gap-1 bg-[#F6F5F0] p-1 rounded-lg border border-[#E8E8DF]">
              <button
                type="button"
                onClick={() => setActiveTab("ALL")}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  activeTab === "ALL"
                    ? "bg-white text-[#26332C] shadow-2xs"
                    : "text-[#788078] hover:text-[#26332C]"
                }`}
              >
                All Records ({transactions.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("INCOME")}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  activeTab === "INCOME"
                    ? "bg-white text-[#315B43] shadow-2xs"
                    : "text-[#788078] hover:text-[#26332C]"
                }`}
              >
                Income Inflows
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("EXPENSE")}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  activeTab === "EXPENSE"
                    ? "bg-white text-[#C77C69] shadow-2xs"
                    : "text-[#788078] hover:text-[#26332C]"
                }`}
              >
                Expenses
              </button>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#788078]" />
              <Input
                placeholder="Search transactions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 h-9 text-xs border-[#E8E8DF] bg-white rounded-lg"
              />
            </div>
          </div>

          {/* Sub Filters: Category & 50/30 Classification */}
          <div className="flex items-center gap-2.5 flex-wrap pt-1 text-xs">
            <span className="text-[#788078] font-medium flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" /> Filters:
            </span>

            {/* Classification Filter (Only on Expense or All) */}
            {activeTab !== "INCOME" && (
              <select
                value={classificationFilter}
                onChange={(e) => setClassificationFilter(e.target.value)}
                className="h-8 px-2.5 rounded-lg border border-[#E8E8DF] bg-white text-xs text-[#26332C] focus:outline-none focus:border-[#315B43]"
              >
                <option value="ALL">All Spending Natures</option>
                <option value="NEEDS">Needs Only (Essential)</option>
                <option value="WANTS">Wants Only (Discretionary)</option>
                <option value="SAVINGS">Savings & Investments</option>
              </select>
            )}

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="h-8 px-2.5 rounded-lg border border-[#E8E8DF] bg-white text-xs text-[#26332C] focus:outline-none focus:border-[#315B43]"
            >
              <option value="ALL">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            {(search || selectedCategory !== "ALL" || classificationFilter !== "ALL") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("ALL");
                  setClassificationFilter("ALL");
                }}
                className="text-xs text-[#C77C69] hover:underline font-semibold ml-auto"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Transactions Table */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center text-xs text-[#788078] flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#315B43]" />
              Loading records...
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="p-12 text-center text-xs text-[#788078] space-y-2">
              <p className="font-semibold text-sm text-[#26332C]">No transactions found</p>
              <p>Add your monthly income or record your daily expenses to see them here.</p>
              <div className="flex justify-center gap-2 pt-2">
                <Button
                  size="sm"
                  onClick={() => setIsAddExpenseOpen(true)}
                  className="bg-[#C77C69] text-white text-xs h-8"
                >
                  Record Expense
                </Button>
                <Button
                  size="sm"
                  onClick={() => setIsAddIncomeOpen(true)}
                  className="bg-[#315B43] text-white text-xs h-8"
                >
                  Add Income
                </Button>
              </div>
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF9F5] border-b border-[#E8E8DF] text-[11px] font-bold uppercase tracking-wider text-[#788078]">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Classification (50/30/20)</th>
                  <th className="py-3 px-4">Payment Method</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E8DF]">
                {filteredTransactions.map((tx) => {
                  const isIncome = tx.type === "IN";
                  const classification =
                    tx.expense_classification ||
                    (["food", "rent", "bills", "healthcare", "education", "transportation"].includes(
                      (tx.category_name || "").toLowerCase()
                    )
                      ? "NEEDS"
                      : "WANTS");

                  return (
                    <tr
                      key={tx.id}
                      className="hover:bg-[#FAF9F5]/70 transition-colors group"
                    >
                      <td className="py-3 px-4 text-[#788078] whitespace-nowrap">
                        {tx.date}
                      </td>

                      <td className="py-3 px-4 font-medium text-[#26332C] max-w-xs truncate">
                        {tx.description || (isIncome ? "Income deposit" : "Expense entry")}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#F6F5F0] border border-[#E8E8DF] text-[#26332C]">
                          {tx.category_name || (isIncome ? "Salary / Inflow" : "General")}
                        </span>
                      </td>

                      {/* Classification Badge & Adjuster */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        {isIncome ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#315B43] bg-[#EBF0EA] px-2 py-0.5 rounded border border-[#D0DDD0]">
                            {tx.income_type === "MONTHLY" ? "Base Salary" : "Extra Income"}
                          </span>
                        ) : (
                          <div className="flex items-center gap-1">
                            <select
                              value={classification}
                              onChange={(e) =>
                                handleUpdateClassification(
                                  tx.id,
                                  e.target.value as "NEEDS" | "WANTS" | "SAVINGS"
                                )
                              }
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded border focus:outline-none cursor-pointer ${
                                classification === "NEEDS"
                                  ? "bg-[#EBF0EA] text-[#315B43] border-[#D0DDD0]"
                                  : classification === "SAVINGS"
                                  ? "bg-[#FAF4E6] text-[#D5A14C] border-[#F2E4C2]"
                                  : "bg-[#FBEBE8] text-[#C77C69] border-[#F5C2B8]"
                              }`}
                              title="Click to change classification"
                            >
                              <option value="NEEDS">Needs (Essential)</option>
                              <option value="WANTS">Wants (Discretionary)</option>
                              <option value="SAVINGS">Savings & Invest</option>
                            </select>
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4 text-[#788078] whitespace-nowrap">
                        {tx.payment_method_display || tx.payment_method || "UPI"}
                      </td>

                      <td
                        className={`py-3 px-4 font-bold text-right whitespace-nowrap ${
                          isIncome ? "text-[#315B43]" : "text-[#26332C]"
                        }`}
                      >
                        {isIncome ? "+" : "-"}
                        {formatINR(tx.amount)}
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleDelete(tx.id)}
                          className="opacity-40 group-hover:opacity-100 hover:text-[#C77C69] p-1 transition-opacity"
                          title="Delete transaction"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* Modals */}
      {isAddExpenseOpen && (
        <AddTransactionModal
          open={isAddExpenseOpen}
          isOpen={isAddExpenseOpen}
          onOpenChange={setIsAddExpenseOpen}
          onClose={() => setIsAddExpenseOpen(false)}
          onSuccess={fetchTransactions}
        />
      )}

      {isAddIncomeOpen && (
        <AddIncomeModal
          open={isAddIncomeOpen}
          isOpen={isAddIncomeOpen}
          onOpenChange={setIsAddIncomeOpen}
          onClose={() => setIsAddIncomeOpen(false)}
          onSuccess={fetchTransactions}
        />
      )}
    </div>
  );
}
