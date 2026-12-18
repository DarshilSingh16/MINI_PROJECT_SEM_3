import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User, Mail, Calendar, ShieldCheck, Loader2, Check, PiggyBank, Building } from "lucide-react";
import api from "@/lib/api";

export default function Profile() {
  const [profile, setProfile] = useState<any>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [defaultSavings, setDefaultSavings] = useState("5000");
  const [monthlyIncome, setMonthlyIncome] = useState("0");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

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
      console.error("Failed to update profile", err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-2">
        <Loader2 className="w-6 h-6 animate-spin text-[#315B43]" />
        <span className="text-xs text-[#788078]">Loading profile preferences...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 max-w-2xl">
      <div>
        <h1 className="text-[26px] font-bold text-[#26332C] tracking-tight leading-tight flex items-center gap-2">
          <User className="w-6 h-6 text-[#315B43]" />
          Account & Financial Preferences
        </h1>
        <p className="text-xs text-[#788078] mt-0.5">
          Manage your personal details, monthly salary baseline, and target savings settings
        </p>
      </div>

      <Card className="p-5 bg-white rounded-xl border border-[#E8E8DF] shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-5">
        {/* Header Avatar */}
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-[#315B43] text-white flex items-center justify-center text-lg font-bold">
            {(firstName ? firstName[0] : profile?.email ? profile.email[0] : "U").toUpperCase()}
          </div>
          <div>
            <h2 className="text-base font-bold text-[#26332C]">
              {firstName || lastName ? `${firstName} ${lastName}`.trim() : "SpendWise Member"}
            </h2>
            <p className="text-xs text-[#788078] flex items-center gap-1.5 mt-0.5">
              <Mail className="w-3 h-3 text-[#879B83]" /> {profile?.email}
            </p>
          </div>
        </div>

        {savedSuccess && (
          <div className="p-2.5 bg-[#EBF0EA] border border-[#DEE6DC] text-[#315B43] text-xs rounded-lg flex items-center gap-2">
            <Check className="w-3.5 h-3.5 text-[#438568]" />
            Profile and financial preferences updated successfully.
          </div>
        )}

        <form onSubmit={handleUpdate} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="firstName" className="text-xs font-semibold text-[#26332C]">First Name</Label>
              <Input
                id="firstName"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="h-8 rounded-lg text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="lastName" className="text-xs font-semibold text-[#26332C]">Last Name</Label>
              <Input
                id="lastName"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="h-8 rounded-lg text-xs"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-[#26332C]">Email Address</Label>
            <Input
              disabled
              value={profile?.email || ""}
              className="h-8 rounded-lg bg-[#F6F5F0] text-[#788078] text-xs border-[#E8E8DF]"
            />
            <p className="text-[11px] text-[#788078]">Account login email address.</p>
          </div>

          {/* Monthly Base Salary / Income */}
          <div className="space-y-1 pt-2 border-t border-[#E8E8DF]">
            <Label htmlFor="monthlyIncome" className="text-xs font-semibold text-[#26332C] flex items-center gap-1.5">
              <Building className="w-3.5 h-3.5 text-[#315B43]" /> Monthly Base Salary (₹)
            </Label>
            <Input
              id="monthlyIncome"
              type="number"
              value={monthlyIncome}
              onChange={(e) => setMonthlyIncome(e.target.value)}
              className="h-8 rounded-lg text-xs"
            />
            <p className="text-[11px] text-[#788078]">
              Your recurring baseline monthly salary (used as the primary benchmark for budget planning).
            </p>
          </div>

          {/* Default Savings Amount Setting */}
          <div className="space-y-1">
            <Label htmlFor="defaultSavings" className="text-xs font-semibold text-[#26332C] flex items-center gap-1.5">
              <PiggyBank className="w-3.5 h-3.5 text-[#315B43]" /> Default Monthly Savings Target (₹)
            </Label>
            <Input
              id="defaultSavings"
              type="number"
              required
              value={defaultSavings}
              onChange={(e) => setDefaultSavings(e.target.value)}
              className="h-8 rounded-lg text-xs"
            />
            <p className="text-[11px] text-[#788078]">
              Default monthly target used for savings rate calculations and automatic AI budget allocations.
            </p>
          </div>

          <Button
            type="submit"
            disabled={saving}
            className="bg-[#315B43] hover:bg-[#274935] text-white text-xs font-semibold h-8 px-5 rounded-lg mt-2 shadow-2xs"
          >
            {saving ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : null}
            Save Changes
          </Button>
        </form>

        <div className="pt-3 border-t border-[#E8E8DF] flex items-center justify-between text-[11px] text-[#788078]">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#315B43]" /> End-to-end data isolation
          </span>
          <span className="flex items-center gap-1.5">
            <Calendar className="w-3 h-3" /> Joined:{" "}
            {profile?.date_joined
              ? new Date(profile.date_joined).toLocaleDateString()
              : "Recently"}
          </span>
        </div>
      </Card>
    </div>
  );
}
