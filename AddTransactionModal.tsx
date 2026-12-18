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
import { Sparkles, Plus, Loader2, ArrowDownRight } from "lucide-react";
import api from "@/lib/api";

const PAYMENT_METHODS = [
  { value: "UPI", label: "UPI (GPay / PhonePe / Paytm)" },
  { value: "CASH", label: "Cash" },
  { value: "CC", label: "Credit Card" },
  { value: "DC", label: "Debit Card" },
  { value: "BANK", label: "Bank Transfer" },
];

interface AddTransactionModalProps {
  open?: boolean;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
  onSuccess?: () => void;
  defaultType?: "EX";
}

export default function AddTransactionModal({
  open,
  isOpen,
  onOpenChange,
  onClose,
  onSuccess,
}: AddTransactionModalProps) {
  const isModalOpen = Boolean(open ?? isOpen);

  const handleClose = () => {
    if (onOpenChange) onOpenChange(false);
    if (onClose) onClose();
  };

  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [categories, setCategories] = useState<any[]>([]);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [description, setDescription] = useState("");
  const [classification, setClassification] = useState<"NEEDS" | "WANTS" | "SAVINGS">("WANTS");
  const [saving, setSaving] = useState(false);

  // Auto-categorize feedback
  const [autoSuggestedName, setAutoSuggestedName] = useState<string | null>(null);
  const [userManuallyChangedCategory, setUserManuallyChangedCategory] = useState(false);

  // New Category sub-input
  const [showNewCatInput, setShowNewCatInput] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [creatingCategory, setCreatingCategory] = useState(false);

  const fetchCategories = async () => {
    try {
      const res = await api.get("/categories/");
      const cats = res.data?.results || res.data || [];
      setCategories(cats);
      if (cats.length > 0) {
        setCategoryId((prev) => prev || String(cats[0].id));
      }
    } catch (err) {
      console.error("Failed to load categories:", err);
    }
  };

  useEffect(() => {
    if (isModalOpen) {
      fetchCategories();
      setAutoSuggestedName(null);
      setUserManuallyChangedCategory(false);
      setShowNewCatInput(false);
    }
  }, [isModalOpen]);

  // Real-time Auto-Categorization for Expense description
  useEffect(() => {
    if (!description.trim() || description.length < 3) {
      setAutoSuggestedName(null);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await api.post("/categories/auto-categorize/", { description });
        const { category_id, category_name, suggested_classification } = res.data;

        if (!userManuallyChangedCategory && category_id) {
          setCategoryId(String(category_id));
          setAutoSuggestedName(category_name);
          if (suggested_classification) {
            setClassification(suggested_classification);
          }
          fetchCategories();
        }
      } catch (err) {
        // Silently ignore auto-categorize errors
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [description, userManuallyChangedCategory]);

  const handleCreateNewCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    setCreatingCategory(true);
    try {
      const res = await api.post("/categories/", { name: newCatName.trim() });
      await fetchCategories();
      setCategoryId(String(res.data.id));
      setUserManuallyChangedCategory(true);
      setAutoSuggestedName(null);
      setNewCatName("");
      setShowNewCatInput(false);
    } catch (err) {
      alert("Failed to create category or category already exists.");
    } finally {
      setCreatingCategory(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount))) return;
    setSaving(true);
    try {
      await api.post("/transactions/", {
        type: "EX",
        amount: Number(amount),
        category: categoryId ? Number(categoryId) : null,
        expense_classification: classification,
        date,
        payment_method: paymentMethod,
        description,
      });
      setAmount("");
      setDescription("");
      handleClose();
      if (onSuccess) onSuccess();
    } catch (err) {
      alert("Error saving expense. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={isModalOpen} onOpenChange={(val) => { if (!val) handleClose(); }}>
      <DialogContent className="max-w-md bg-white p-6 rounded-2xl border border-[#E8E8DF] shadow-xl">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#C77C69]/10 text-[#C77C69] border border-[#C77C69]/20 flex items-center justify-center shrink-0">
              <ArrowDownRight className="w-4 h-4" />
            </div>
            <div>
              <DialogTitle className="text-base font-bold text-[#26332C]">
                Record Expense
              </DialogTitle>
              <p className="text-xs text-[#788078]">
                Add an expenditure and keep budget allocations updated
              </p>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Amount */}
          <div className="space-y-1">
            <Label htmlFor="amount" className="text-xs font-semibold text-[#26332C]">
              Expense Amount (₹ INR)
            </Label>
            <div className="relative">
              <span className="pointer-events-none select-none absolute left-3 top-2 text-sm font-bold text-[#788078]">₹</span>
              <Input
                id="amount"
                type="number"
                step="0.01"
                required
                placeholder="e.g. 650"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="pl-7 h-9 text-sm font-semibold rounded-lg border-[#E8E8DF]"
              />
            </div>
          </div>

          {/* Description with Auto-Categorize */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <Label htmlFor="description" className="text-xs font-semibold text-[#26332C]">
                Description / Merchant
              </Label>
              {autoSuggestedName && (
                <span className="text-[11px] font-medium text-[#438568] flex items-center gap-1 bg-[#EBF0EA] border border-[#DEE6DC] px-2 py-0.5 rounded-md">
                  <Sparkles className="w-3 h-3" /> Auto: {autoSuggestedName}
                </span>
              )}
            </div>
            <Input
              id="description"
              placeholder="e.g. Grocery store, Starbucks, Uber, Electricity bill..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="h-9 text-xs rounded-lg border-[#E8E8DF]"
            />
          </div>

          {/* Category Selection + Quick Add */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-semibold text-[#26332C]">
                Category
              </Label>
              <button
                type="button"
                onClick={() => setShowNewCatInput(!showNewCatInput)}
                className="text-xs text-[#315B43] font-semibold hover:underline flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> Add Category
              </button>
            </div>

            {showNewCatInput && (
              <div className="flex items-center gap-2 p-2 bg-[#F6F5F0] rounded-lg border border-[#E8E8DF] mb-2">
                <Input
                  placeholder="New category name..."
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="h-8 text-xs bg-white"
                />
                <Button
                  type="button"
                  size="sm"
                  onClick={handleCreateNewCategory}
                  disabled={creatingCategory || !newCatName.trim()}
                  className="h-8 px-3 text-xs bg-[#315B43] text-white hover:bg-[#274935]"
                >
                  {creatingCategory ? <Loader2 className="w-3 h-3 animate-spin" /> : "Save"}
                </Button>
              </div>
            )}

            <select
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setUserManuallyChangedCategory(true);
                setAutoSuggestedName(null);
              }}
              className="w-full h-9 rounded-lg border border-[#E8E8DF] bg-white px-3 py-1 text-xs text-[#26332C] focus:outline-none focus:border-[#315B43] focus:ring-1 focus:ring-[#315B43]"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* 50/30/20 Expense Classification */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-semibold text-[#26332C]">
                Spending Nature (50/30/20)
              </Label>
              <span className="text-[10px] text-[#788078]">For habit analysis</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setClassification("NEEDS")}
                className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all text-center ${
                  classification === "NEEDS"
                    ? "bg-[#315B43] text-white border-[#315B43] shadow-xs"
                    : "bg-[#F6F5F0] text-[#26332C] border-[#E8E8DF] hover:border-[#315B43]"
                }`}
              >
                Needs (Essential)
              </button>
              <button
                type="button"
                onClick={() => setClassification("WANTS")}
                className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all text-center ${
                  classification === "WANTS"
                    ? "bg-[#C77C69] text-white border-[#C77C69] shadow-xs"
                    : "bg-[#F6F5F0] text-[#26332C] border-[#E8E8DF] hover:border-[#C77C69]"
                }`}
              >
                Wants (Lifestyle)
              </button>
              <button
                type="button"
                onClick={() => setClassification("SAVINGS")}
                className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all text-center ${
                  classification === "SAVINGS"
                    ? "bg-[#D5A14C] text-white border-[#D5A14C] shadow-xs"
                    : "bg-[#F6F5F0] text-[#26332C] border-[#E8E8DF] hover:border-[#D5A14C]"
                }`}
              >
                Savings / SIP
              </button>
            </div>
          </div>

          {/* Date & Payment Method */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="date" className="text-xs font-semibold text-[#26332C]">
                Date
              </Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-9 text-xs rounded-lg border-[#E8E8DF]"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold text-[#26332C]">
                Payment Method
              </Label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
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
              disabled={saving || !amount}
              className="text-xs h-9 px-5 bg-[#315B43] text-white hover:bg-[#274935] font-semibold"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : null}
              Save Expense
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
