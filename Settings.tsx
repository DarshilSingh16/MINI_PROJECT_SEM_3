import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Settings as SettingsIcon,
  User,
  Mail,
  ShieldCheck,
  Loader2,
  Check,
  PiggyBank,
  Building,
  Download,
  IndianRupee,
} from "lucide-react";
import api from "@/lib/api";

export default function Settings() {
  const [profile, setProfile] = useState<any>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [defaultSavings, setDefaultSavings] = useState("5000");
  const [monthlyIncome, setMonthlyIncome] = useState("0");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get("/auth/profile/");
        setProfile(res.data);
        setFirstName(res.data.first_name || "");
        setLastName(res.data.last_name || "");
        setDefaultSavings(String(res.data.default_savings_target || "5000"));
        setMonthlyIncome(String(res.data.monthly_income || "0"));
      } catch (err) {
        console.error("Failed to load profile", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedSuccess(false);
    try {
      const res = await api.patch("/auth/profile/", {
        first_name: firstName,
        last_name: lastName,
        default_savings_target: Number(defaultSavings) || 5000,
        monthly_income: Number(monthlyIncome) || 0,
      });
      setProfile(res.data);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      alert("Failed to update preferences.");
    } finally {
      setSaving(false);
    }
  };

  const handleExportCSV = async () => {
    setExporting(true);
    try {
      const res = await api.get("/transactions/export-csv/", { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `SpendWise_Data_${new Date().toISOString().split("T")[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert("Failed to export data.");
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-2">
        <Loader2 className="w-8 h-8 animate-spin text-[#315B43]" />
        <span className="text-xs text-[#788078]">Loading settings & profile...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 max-w-3xl">
      {/* Header */}
      <div className="pb-2 border-b border-[#E8E8DF]">
        <div className="flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-[#315B43]" />
          <h1 className="text-2xl md:text-[28px] font-bold text-[#26332C] tracking-tight">
            Settings & Financial Preferences
          </h1>
        </div>
        <p className="text-xs text-[#788078] mt-1">
          Configure baseline income, savings benchmarks, personal details, and data backups.
        </p>
      </div>

      <form onSubmit={handleUpdate} className="space-y-6">
        {/* User Card */}
        <Card className="p-5 bg-white rounded-2xl border border-[#E8E8DF] shadow-2xs space-y-4">
          <div className="flex items-center gap-3 border-b border-[#E8E8DF] pb-4">
            <div className="w-12 h-12 rounded-xl bg-[#315B43] text-white flex items-center justify-center font-bold text-base">
              {(firstName[0] || profile?.email[0] || "U").toUpperCase()}
            </div>
            <div>
              <div className="font-bold text-sm text-[#26332C]">
                {firstName ? `${firstName} ${lastName}` : profile?.email}
              </div>
              <div className="text-xs text-[#788078] flex items-center gap-1 mt-0.5">
                <Mail className="w-3.5 h-3.5" />
                {profile?.email}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-[#26332C]">First Name</Label>
              <Input
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="First Name"
                className="h-9 text-xs border-[#E8E8DF]"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-[#26332C]">Last Name</Label>
              <Input
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Last Name"
                className="h-9 text-xs border-[#E8E8DF]"
              />
            </div>
          </div>
        </Card>

        {/* Baseline Financial Parameters */}
        <Card className="p-5 bg-white rounded-2xl border border-[#E8E8DF] shadow-2xs space-y-4">
          <div className="border-b border-[#E8E8DF] pb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#788078]">
              Financial Baselines & Benchmarks
            </h3>
            <p className="text-xs text-[#26332C] mt-0.5 font-medium">
              These figures power the 50/30/20 guidelines and automatic coach suggestions
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-[#26332C] flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-[#315B43]" /> Baseline Monthly Income (₹)
              </Label>
              <Input
                type="number"
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(e.target.value)}
                placeholder="e.g. 45000"
                className="h-9 text-xs border-[#E8E8DF]"
              />
              <span className="text-[10px] text-[#788078]">Your standard base salary or stipend</span>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-[#26332C] flex items-center gap-1.5">
                <PiggyBank className="w-3.5 h-3.5 text-[#D5A14C]" /> Default Monthly Savings Target (₹)
              </Label>
              <Input
                type="number"
                value={defaultSavings}
                onChange={(e) => setDefaultSavings(e.target.value)}
                placeholder="e.g. 5000"
                className="h-9 text-xs border-[#E8E8DF]"
              />
              <span className="text-[10px] text-[#788078]">Standard allocation target (aim for &ge;20%)</span>
            </div>
          </div>

          <div className="p-3 bg-[#FAF9F5] rounded-xl border border-[#E8E8DF] text-xs text-[#525E57] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-[#315B43]" />
              <span>Default Platform Currency: <strong>Indian Rupee (₹)</strong></span>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#EBF0EA] text-[#315B43]">
              Active
            </span>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="text-xs">
              {savedSuccess && (
                <span className="text-[#315B43] font-semibold flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> Preferences saved successfully!
                </span>
              )}
            </div>

            <Button
              type="submit"
              disabled={saving}
              className="bg-[#315B43] hover:bg-[#254834] text-white text-xs h-9 px-5 font-semibold"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : null}
              Save Preferences
            </Button>
          </div>
        </Card>

        {/* Data Management Card */}
        <Card className="p-5 bg-white rounded-2xl border border-[#E8E8DF] shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#788078]">
                Data Portability & Export
              </h3>
              <p className="text-xs text-[#26332C] mt-0.5 font-medium">
                Download a complete CSV ledger of your recorded transactions and income
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              disabled={exporting}
              className="text-xs h-9 border-[#E8E8DF] hover:bg-[#F0F0EB]"
            >
              <Download className="w-3.5 h-3.5 mr-1.5" />
              {exporting ? "Exporting..." : "Download CSV Backup"}
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
