import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  TrendingUp,
  Target,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Sparkles,
  Loader2,
  PieChart,
  Percent,
  Flame,
  Info,
  Clock,
  ArrowRight,
  BookOpen,
  Award,
  AlertCircle,
} from "lucide-react";
import api from "@/lib/api";

export default function Progress() {
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [habitsData, setHabitsData] = useState<any>(null);
  const [goals, setGoals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [togglingHabit, setTogglingHabit] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const [dRes, hRes, gRes] = await Promise.all([
        api.get("/analytics/dashboard/"),
        api.get("/habits/"),
        api.get("/savings-goals/"),
      ]);
      setDashboardData(dRes.data);
      setHabitsData(hRes.data);
      setGoals(gRes.data?.results || gRes.data || []);
    } catch (err) {
      console.error("Failed to load progress data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggleHabit = async (habitKey: string) => {
    setTogglingHabit(habitKey);
    try {
      await api.post("/habits/", { habit_key: habitKey });
      const hRes = await api.get("/habits/");
      setHabitsData(hRes.data);
    } catch (err) {
      alert("Failed to update habit check-in.");
    } finally {
      setTogglingHabit(null);
    }
  };

  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#315B43]" />
        <p className="text-xs font-medium text-[#788078]">Loading financial progress & habits...</p>
      </div>
    );
  }

  const spending = dashboardData?.spending_habits || {};
  const learning = dashboardData?.learning_summary || {};
  const overspending = dashboardData?.overspending || {};
  const savingsRate = Number(dashboardData?.savings_rate || 0);

  // 1. Savings Rate Score (0 to 20 pts)
  let savingsRateScore = 0;
  if (savingsRate >= 20) savingsRateScore = 20;
  else if (savingsRate >= 10) savingsRateScore = 12;
  else if (savingsRate > 0) savingsRateScore = 6;

  // 2. Needs vs Wants Balance Score (0 to 20 pts)
  const wantsPct = Number(spending.wants_percentage || 0);
  let wantsScore = 0;
  if (wantsPct <= 30 && wantsPct > 0) wantsScore = 20;
  else if (wantsPct <= 45) wantsScore = 12;
  else if (wantsPct > 45) wantsScore = 6;
  else wantsScore = 10;

  // 3. Budget Adherence Score (0 to 20 pts)
  let budgetScore = 20;
  if (overspending.has_overspent) {
    const count = overspending.overspent_categories?.length || 1;
    budgetScore = Math.max(0, 20 - count * 8);
  }

  // 4. Emergency Cushion Score (0 to 20 pts)
  const emergencyGoals = goals.filter((g) =>
    (g.name || "").toLowerCase().includes("emergency")
  );
  let emergencyScore = 0;
  if (emergencyGoals.length > 0) {
    const avgPct =
      emergencyGoals.reduce((sum, g) => sum + (g.progress_percent || 0), 0) /
      emergencyGoals.length;
    emergencyScore = Math.min(20, Math.round((avgPct / 100) * 20));
  } else if (goals.length > 0) {
    emergencyScore = 10;
  }

  // 5. Learning & Habit Consistency Score (0 to 20 pts)
  const lessonPct = Number(learning.completion_pct || 0);
  const learningScore = Math.min(20, Math.round((lessonPct / 100) * 12) + (habitsData?.habits?.filter((h: any) => h.is_completed_today).length || 0) * 2);

  const totalHealthScore = Math.min(
    100,
    savingsRateScore + wantsScore + budgetScore + emergencyScore + learningScore
  );

  return (
    <div className="space-y-6 pb-12 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-[#E8E8DF]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl md:text-[28px] font-bold text-[#26332C] tracking-tight">
              Financial Progress & Habit Building
            </h1>
          </div>
          <p className="text-xs text-[#788078] mt-1">
            Evaluate your long-term money discipline, review weekly spending reflections, and track key indicators with 100% transparent math.
          </p>
        </div>

        <Link
          to="/coach?mode=my_money"
          className="text-xs font-semibold bg-[#315B43] hover:bg-[#254834] text-white px-3.5 py-2 rounded-lg inline-flex items-center gap-1.5 transition-colors shadow-2xs self-start md:self-auto"
        >
          Ask Coach for Feedback <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* SECTION 1: Transparent Financial Health Indicator */}
      <Card className="p-6 bg-white border border-[#E8E8DF] rounded-2xl shadow-2xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E8E8DF] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#EBF0EA] text-[#315B43] flex items-center justify-center font-bold text-lg">
              {totalHealthScore}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-[#26332C]">
                  Personal Financial Health Indicator
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#EBF0EA] text-[#315B43] border border-[#D0DDD0]">
                  {totalHealthScore >= 75
                    ? "Strong Financial Health"
                    : totalHealthScore >= 50
                    ? "Moderate Discipline"
                    : "Building Basics"}
                </span>
              </div>
              <p className="text-xs text-[#788078] mt-0.5">
                Transparent composite benchmark calculated from 5 foundational financial factors (20 pts each).
              </p>
            </div>
          </div>
        </div>

        {/* 5 Component Breakdown Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {/* Factor 1: Savings Rate */}
          <div className="p-3.5 bg-[#FAF9F5] rounded-xl border border-[#E8E8DF] space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-[#26332C]">1. Savings Rate</span>
              <span className="font-bold text-[#315B43]">{savingsRateScore}/20</span>
            </div>
            <div className="text-sm font-bold text-[#26332C]">{savingsRate}%</div>
            <p className="text-[10px] text-[#788078]">Target: &ge;20% of income</p>
          </div>

          {/* Factor 2: Needs vs Wants */}
          <div className="p-3.5 bg-[#FAF9F5] rounded-xl border border-[#E8E8DF] space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-[#26332C]">2. Wants Control</span>
              <span className="font-bold text-[#315B43]">{wantsScore}/20</span>
            </div>
            <div className="text-sm font-bold text-[#26332C]">{wantsPct}%</div>
            <p className="text-[10px] text-[#788078]">Target: &le;30% of expenses</p>
          </div>

          {/* Factor 3: Budget Adherence */}
          <div className="p-3.5 bg-[#FAF9F5] rounded-xl border border-[#E8E8DF] space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-[#26332C]">3. Budget Adherence</span>
              <span className="font-bold text-[#315B43]">{budgetScore}/20</span>
            </div>
            <div className="text-sm font-bold text-[#26332C]">
              {overspending.has_overspent ? "Limits Exceeded" : "On Track"}
            </div>
            <p className="text-[10px] text-[#788078]">Within category limits</p>
          </div>

          {/* Factor 4: Emergency Cushion */}
          <div className="p-3.5 bg-[#FAF9F5] rounded-xl border border-[#E8E8DF] space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-[#26332C]">4. Emergency Cushion</span>
              <span className="font-bold text-[#315B43]">{emergencyScore}/20</span>
            </div>
            <div className="text-sm font-bold text-[#26332C]">
              {emergencyGoals.length > 0 ? "Goal Active" : "No Target Set"}
            </div>
            <p className="text-[10px] text-[#788078]">Target: 3-6 months liquid buffer</p>
          </div>

          {/* Factor 5: Learning & Habits */}
          <div className="p-3.5 bg-[#FAF9F5] rounded-xl border border-[#E8E8DF] space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-[#26332C]">5. Learning & Habits</span>
              <span className="font-bold text-[#315B43]">{learningScore}/20</span>
            </div>
            <div className="text-sm font-bold text-[#26332C]">
              {learning.completed_lessons || 0} Lessons
            </div>
            <p className="text-[10px] text-[#788078]">Curriculum mastery & daily logs</p>
          </div>
        </div>

        {/* Calculation Transparency & Limitations Disclaimer */}
        <div className="p-3 bg-[#FAF4E6] rounded-xl border border-[#F2E4C2] text-xs text-[#8A6318] flex items-start gap-2">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#D5A14C]" />
          <span>
            <strong>Calculation Transparency & Scope:</strong> This score is an educational health indicator calculated purely from your self-recorded transactions, 50/30/20 balance, and learning progress. It is <em>not</em> an official CIBIL credit score or investment rating.
          </span>
        </div>
      </Card>

      {/* SECTION 2: SMART FINANCIAL HABITS & WEEKLY REFLECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Habit Routines */}
        <Card className="lg:col-span-7 p-5 bg-white border border-[#E8E8DF] rounded-xl shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E8E8DF] pb-3">
            <div>
              <h2 className="text-sm font-semibold text-[#26332C] uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#315B43]" />
                Daily & Weekly Financial Habits
              </h2>
              <p className="text-xs text-[#788078]">
                Check in regularly to build lasting financial routines without guilt or stress
              </p>
            </div>
          </div>

          {/* Habits Check-in List */}
          <div className="space-y-2.5">
            {habitsData?.habits?.map((habit: any) => {
              const isDone = habit.is_completed_today;
              const isToggling = togglingHabit === habit.habit_key;

              return (
                <div
                  key={habit.id || habit.habit_key}
                  className={`p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                    isDone
                      ? "bg-[#EBF0EA]/60 border-[#D0DDD0]"
                      : "bg-[#FAF9F5] border-[#E8E8DF] hover:border-[#315B43]/50"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => handleToggleHabit(habit.habit_key)}
                      disabled={isToggling}
                      className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                        isDone
                          ? "bg-[#315B43] text-white border-[#315B43]"
                          : "bg-white border-[#E8E8DF] hover:border-[#315B43]"
                      }`}
                    >
                      {isToggling ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : isDone ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : null}
                    </button>

                    <div>
                      <h4
                        className={`text-xs font-bold ${
                          isDone ? "text-[#315B43] line-through opacity-80" : "text-[#26332C]"
                        }`}
                      >
                        {habit.title}
                      </h4>
                      <p className="text-[11px] text-[#788078] mt-0.5">{habit.description}</p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className="text-[11px] font-bold text-[#D5A14C] flex items-center gap-1 bg-[#FAF4E6] px-2 py-0.5 rounded-full border border-[#F2E4C2]">
                      <Flame className="w-3 h-3" /> {habit.streak_count || 0} Streak
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Weekly Reflection Card */}
        <Card className="lg:col-span-5 p-5 bg-linear-to-br from-white to-[#F9F9F5] border border-[#E8E8DF] rounded-xl shadow-2xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 border-b border-[#E8E8DF] pb-3">
              <div className="w-7 h-7 rounded-lg bg-[#EBF0EA] text-[#315B43] flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#315B43]">
                  Behavioral Awareness
                </span>
                <h3 className="text-xs font-bold text-[#26332C]">Weekly Spending Reflection</h3>
              </div>
            </div>

            <div className="mt-4 p-4 bg-white rounded-xl border border-[#E8E8DF] space-y-2 shadow-2xs">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#788078]">
                This Week's Pattern:
              </div>
              <p className="text-xs font-medium text-[#26332C] leading-relaxed">
                "{habitsData?.weekly_reflection || "Log your transactions in My Money to reveal weekly reflections."}"
              </p>
            </div>

            <div className="mt-4 space-y-2 text-xs text-[#525E57] leading-relaxed">
              <p>
                <strong>The Goal of Awareness:</strong> You should never feel ashamed or guilty for spending money on things you love. The objective is simply awareness—knowing what you spent, why you spent it, and making sure your future self is taken care of first.
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-[#E8E8DF]">
            <Link
              to="/money"
              className="text-xs font-semibold text-[#315B43] hover:underline inline-flex items-center gap-1"
            >
              Review Recent Transactions in My Money <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </Card>
      </div>

      {/* SECTION 3: Financial Goals & Emergency Cushion Progress */}
      <Card className="p-5 bg-white border border-[#E8E8DF] rounded-xl shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-[#E8E8DF] pb-3">
          <div>
            <h2 className="text-sm font-semibold text-[#26332C] uppercase tracking-wider flex items-center gap-1.5">
              <Target className="w-4 h-4 text-[#315B43]" />
              Active Goals & Emergency Buffers ({goals.length})
            </h2>
            <p className="text-xs text-[#788078]">
              Track your progress toward key financial safety and savings milestones
            </p>
          </div>
          <Link
            to="/budget-goals"
            className="text-xs font-semibold text-[#315B43] hover:underline flex items-center gap-0.5"
          >
            Manage Goals <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {goals.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#788078] space-y-2">
            <p>No financial goals created yet.</p>
            <Link
              to="/budget-goals"
              className="inline-block text-xs font-semibold bg-[#315B43] text-white px-3 py-1.5 rounded-lg"
            >
              Establish a 3-Month Emergency Goal
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {goals.map((g) => {
              const pct = Math.min(100, Math.round(g.progress_percent || 0));
              return (
                <div
                  key={g.id}
                  className="p-3.5 bg-[#FAF9F5] rounded-xl border border-[#E8E8DF] space-y-2"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-xs font-bold text-[#26332C]">{g.name}</h4>
                      <span className="text-[10px] text-[#788078]">Due {g.target_date}</span>
                    </div>
                    <span className="text-xs font-bold text-[#315B43]">{pct}%</span>
                  </div>

                  <div className="w-full h-2 bg-[#E8E8DF] rounded-full overflow-hidden">
                    <div style={{ width: `${pct}%` }} className="h-full bg-[#315B43] rounded-full" />
                  </div>

                  <div className="flex justify-between text-[11px] text-[#788078]">
                    <span>Saved: {formatINR(g.current_amount)}</span>
                    <span>Target: {formatINR(g.target_amount)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
