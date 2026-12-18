import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Plus,
  Download,
  Search,
  Trash2,
  Filter,
  Loader2,
  Tag,
  TrendingUp,
  Sparkles,
  Building,
} from "lucide-react";
import api from "@/lib/api";
import AddTransactionModal from "@/components/AddTransactionModal";
import AddIncomeModal from "@/components/AddIncomeModal";

export default function Transactions() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<string>("ALL");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [isAddIncomeOpen, setIsAddIncomeOpen] = useState(false);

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
    if (!window.confirm("Are you sure you want to delete this transaction?")) return;
    try {
      await api.delete(`/transactions/${id}/`);
      setTransactions((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      console.error("Failed to delete transaction", err);
    }
  };

  const handleExportCSV = () => {
    window.open("/api/transactions/export-csv/", "_blank");
  };

  const filteredTransactions = transactions.filter((t) => {
    const matchesSearch =
      (t.description || "").toLowerCase().includes(search.toLowerCase()) ||
      (t.category_name || "").toLowerCase().includes(search.toLowerCase());

    let matchesType = true;
    if (filterType === "EX") matchesType = t.type === "EX";
    else if (filterType === "MONTHLY") matchesType = t.type === "IN" && (t.income_type === "MONTHLY" || !t.income_type);
    else if (filterType === "EXTRA") matchesType = t.type === "IN" && t.income_type === "EXTRA";
    else if (filterType === "ALL_IN") matchesType = t.type === "IN";

    const matchesCat =
      selectedCategory === "ALL" || String(t.category) === selectedCategory;
    return matchesSearch && matchesType && matchesCat;
  });

  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-[26px] font-bold text-[#26332C] tracking-tight leading-tight">
            Transactions
          </h1>
          <p className="text-xs text-[#788078] mt-0.5">
            Record, filter, and organize all your income and expenditure ledger
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            className="border-[#E8E8DF] text-[#26332C] hover:bg-white text-xs h-8"
          >
            <Download className="w-3.5 h-3.5 text-[#788078]" /> Export CSV
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsAddIncomeOpen(true)}
            className="bg-[#EBF0EA] border-[#DEE6DC] text-[#315B43] hover:bg-[#DEE6DC] text-xs font-semibold h-8"
          >
            <TrendingUp className="w-3.5 h-3.5 text-[#438568]" /> Add Income
          </Button>

          <Button
            size="sm"
            onClick={() => setIsAddExpenseOpen(true)}
            className="bg-[#315B43] hover:bg-[#274935] text-white text-xs font-semibold h-8 shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5" /> Add Expense
          </Button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <Card className="p-3.5 bg-white rounded-xl border border-[#E8E8DF] shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#788078]" />
          <Input
            placeholder="Search notes, merchants, or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-8 rounded-lg border-[#E8E8DF] text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-between md:justify-end">
          {/* Category Filter */}
          <div className="flex items-center gap-1.5 text-xs text-[#788078]">
            <Tag className="w-3.5 h-3.5" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="h-8 px-2.5 rounded-lg border border-[#E8E8DF] bg-white text-xs text-[#26332C] focus:outline-none focus:border-[#315B43] focus:ring-1 focus:ring-[#315B43]"
            >
              <option value="ALL">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Type Filter Tabs: All / Expenses / Monthly / Extra */}
          <div className="flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-[#788078]" />
            <div className="flex rounded-lg border border-[#E8E8DF] p-0.5 bg-[#F6F5F0] text-xs">
              {[
                { id: "ALL", label: "All" },
                { id: "EX", label: "Expenses" },
                { id: "MONTHLY", label: "Monthly Base" },
                { id: "EXTRA", label: "Extra Income" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFilterType(tab.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                    filterType === tab.id
                      ? "bg-white text-[#26332C] shadow-2xs border border-[#E8E8DF]"
                      : "text-[#788078] hover:text-[#26332C]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Transaction List Table */}
      <Card className="bg-white rounded-xl border border-[#E8E8DF] shadow-[0_1px_3px_rgba(0,0,0,0.03)] overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center p-12 gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-[#315B43]" />
            <span className="text-xs text-[#788078]">Loading transactions...</span>
          </div>
        ) : filteredTransactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8E8DF] bg-[#FAF9F5] text-[11px] font-semibold uppercase tracking-wider text-[#788078]">
                  <th className="py-2.5 px-4">Date</th>
                  <th className="py-2.5 px-4">Description</th>
                  <th className="py-2.5 px-4">Category</th>
                  <th className="py-2.5 px-4">Payment</th>
                  <th className="py-2.5 px-4 text-right">Amount</th>
                  <th className="py-2.5 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E8DF]/70 text-xs">
                {filteredTransactions.map((tx) => {
                  const isIncome = tx.type === "IN";
                  const isExtra = tx.income_type === "EXTRA";
                  return (
                    <tr key={tx.id} className="hover:bg-[#FAF9F5] transition-colors">
                      <td className="py-3 px-4 text-[#788078] whitespace-nowrap">{tx.date}</td>
                      <td className="py-3 px-4 font-semibold text-[#26332C]">
                        <div className="flex items-center gap-2">
                          <span>{tx.description || (isIncome ? "Income" : "Expense")}</span>
                          {isExtra && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#EBF0EA] border border-[#DEE6DC] text-[#315B43] font-semibold flex items-center gap-1">
                              <Sparkles className="w-2.5 h-2.5" /> Extra
                            </span>
                          )}
                          {isIncome && !isExtra && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#EBF0EA] border border-[#DEE6DC] text-[#438568] font-semibold flex items-center gap-1">
                              <Building className="w-2.5 h-2.5" /> Monthly
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-block px-2 py-0.5 rounded-md bg-[#F6F5F0] border border-[#E8E8DF] text-[#26332C] font-medium text-[11px]">
                          {tx.category_name || (isIncome ? "Income" : "General")}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[#788078]">
                        {tx.payment_method_display || tx.payment_method}
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-bold whitespace-nowrap ${
                          isIncome ? "text-[#438568]" : "text-[#26332C]"
                        }`}
                      >
                        {isIncome ? "+" : "-"} {formatINR(Number(tx.amount))}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => handleDelete(tx.id)}
                          className="p-1 text-[#788078] hover:text-[#C77C69] rounded hover:bg-[#FAF3F1] transition-colors"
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
          </div>
        ) : (
          <div className="text-center py-12 text-[#788078] text-xs">
            No transactions found matching your criteria.
          </div>
        )}
      </Card>

      {/* Add Expense Modal */}
      <AddTransactionModal
        open={isAddExpenseOpen}
        onOpenChange={setIsAddExpenseOpen}
        onSuccess={() => {
          fetchTransactions();
          fetchCategories();
        }}
        defaultType="EX"
      />

      {/* Add Income Dedicated Modal */}
      <AddIncomeModal
        open={isAddIncomeOpen}
        onOpenChange={setIsAddIncomeOpen}
        onSuccess={() => {
          fetchTransactions();
          fetchCategories();
        }}
      />
    </div>
  );
}
