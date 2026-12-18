import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Wallet, Loader2, AlertCircle } from "lucide-react";
import api from "@/lib/api";

export default function Register() {
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await api.post("/auth/register/", {
        email,
        password,
        first_name: firstName,
        last_name: lastName,
      });
      const { access, refresh } = response.data;
      if (access) {
        localStorage.setItem("accessToken", access);
        localStorage.setItem("refreshToken", refresh);
        navigate("/");
      } else {
        navigate("/login");
      }
    } catch (err: any) {
      const data = err.response?.data;
      if (data && typeof data === "object") {
        const firstKey = Object.keys(data)[0];
        const val = data[firstKey];
        setError(Array.isArray(val) ? `${firstKey}: ${val[0]}` : String(val));
      } else {
        setError("Failed to register. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F5F0] flex items-center justify-center p-4">
      <Card className="w-full max-w-sm p-7 bg-white shadow-[0_4px_20px_rgba(0,0,0,0.05)] rounded-2xl border border-[#E8E8DF]">
        <div className="flex flex-col items-center mb-6">
          <div className="w-10 h-10 rounded-xl bg-[#315B43] flex items-center justify-center text-white mb-3 shadow-2xs">
            <Wallet className="w-5 h-5 text-[#EBF0EA]" />
          </div>
          <h1 className="text-xl font-bold text-[#26332C] tracking-tight">
            Create an Account
          </h1>
          <p className="text-xs text-[#788078] mt-1 text-center">
            Start tracking and growing your wealth with SpendWise
          </p>
        </div>

        {error && (
          <div className="mb-4 p-2.5 rounded-lg bg-[#FAF3F1] border border-[#C77C69]/30 text-[#C77C69] text-xs flex items-center gap-2">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <Label htmlFor="firstName" className="text-xs font-semibold text-[#26332C]">
                First Name
              </Label>
              <Input
                id="firstName"
                placeholder="John"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="h-8 rounded-lg border-[#E8E8DF] text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="lastName" className="text-xs font-semibold text-[#26332C]">
                Last Name
              </Label>
              <Input
                id="lastName"
                placeholder="Doe"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="h-8 rounded-lg border-[#E8E8DF] text-xs"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="email" className="text-xs font-semibold text-[#26332C]">
              Email Address
            </Label>
            <Input
              id="email"
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-8 rounded-lg border-[#E8E8DF] text-xs"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="password" className="text-xs font-semibold text-[#26332C]">
              Password (min. 6 chars)
            </Label>
            <Input
              id="password"
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-8 rounded-lg border-[#E8E8DF] text-xs"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full h-9 bg-[#315B43] hover:bg-[#274935] text-white font-semibold rounded-lg text-xs transition-colors mt-2 shadow-2xs"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Creating account...
              </span>
            ) : (
              "Get Started"
            )}
          </Button>
        </form>

        <p className="text-center text-xs text-[#788078] mt-5">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-[#315B43] hover:underline font-semibold"
          >
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}
