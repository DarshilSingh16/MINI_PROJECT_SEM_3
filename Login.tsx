import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Wallet, Loader2, AlertCircle } from "lucide-react";
import api from "@/lib/api";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await api.post("/auth/login/", { email, password });
      const { access, refresh } = response.data;
      localStorage.setItem("accessToken", access);
      localStorage.setItem("refreshToken", refresh);
      navigate("/");
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          "Invalid email or password. Please try again."
      );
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
            Sign In to SpendWise
          </h1>
          <p className="text-xs text-[#788078] mt-1 text-center">
            Personal finance management & intelligence
          </p>
        </div>

        {error && (
          <div className="mb-4 p-2.5 rounded-lg bg-[#FAF3F1] border border-[#C77C69]/30 text-[#C77C69] text-xs flex items-center gap-2">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-1">
            <Label htmlFor="email" className="text-xs font-semibold text-[#26332C]">
              Email Address
            </Label>
            <Input
              id="email"
              type="email"
              required
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-9 rounded-lg border-[#E8E8DF] text-xs"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="password" className="text-xs font-semibold text-[#26332C]">
              Password
            </Label>
            <Input
              id="password"
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-9 rounded-lg border-[#E8E8DF] text-xs"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full h-9 bg-[#315B43] hover:bg-[#274935] text-white font-semibold rounded-lg text-xs transition-colors mt-2 shadow-2xs"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Signing in...
              </span>
            ) : (
              "Sign In"
            )}
          </Button>
        </form>

        <p className="text-center text-xs text-[#788078] mt-5">
          New to SpendWise?{" "}
          <Link
            to="/register"
            className="text-[#315B43] hover:underline font-semibold"
          >
            Create an account
          </Link>
        </p>
      </Card>
    </div>
  );
}
