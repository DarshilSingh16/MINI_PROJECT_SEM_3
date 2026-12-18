import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./routes/Dashboard";
import MyMoney from "./routes/MyMoney";
import BudgetGoals from "./routes/BudgetGoals";
import LearnFinance from "./routes/LearnFinance";
import FinancialCoach from "./routes/FinancialCoach";
import Progress from "./routes/Progress";
import Settings from "./routes/Settings";
import Login from "./routes/Login";
import Register from "./routes/Register";
import Sidebar from "./components/layout/Sidebar";

function PrivateRoute({ children }: { children: JSX.Element }) {
  const token = localStorage.getItem("accessToken");
  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Router>
      <div className="flex min-h-screen bg-[#F6F5F0] text-[#26332C]">
        <Sidebar />
        <main className="flex-1 min-w-0 overflow-y-auto">
          <div className="max-w-7xl mx-auto p-6 md:p-8">
            <Routes>
              {/* Public Authentication Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Protected Authenticated Routes */}
              <Route
                path="/*"
                element={
                  <PrivateRoute>
                    <Routes>
                      {/* 1. Dashboard (Financial Awareness Hub) */}
                      <Route path="/" element={<Dashboard />} />

                      {/* 2. My Money (Transactions + Inflow + 50/30/20 Classification) */}
                      <Route path="/money" element={<MyMoney />} />
                      <Route path="/transactions" element={<Navigate to="/money" replace />} />

                      {/* 3. Budget & Goals (Monthly Allocations + Emergency & Savings Goals) */}
                      <Route path="/budget-goals" element={<BudgetGoals />} />
                      <Route path="/budget" element={<Navigate to="/budget-goals" replace />} />
                      <Route path="/goals" element={<Navigate to="/budget-goals" replace />} />

                      {/* 4. Learn Finance (Structured Curriculum & 5 Simulators) */}
                      <Route path="/learn" element={<LearnFinance />} />
                      <Route path="/learning" element={<Navigate to="/learn" replace />} />

                      {/* 5. Financial Coach (AI Literacy Teacher & Ledger Analyst) */}
                      <Route path="/coach" element={<FinancialCoach />} />
                      <Route path="/assistant" element={<Navigate to="/coach" replace />} />

                      {/* 6. Progress (Health Indicator, Habit System & Weekly Reflection) */}
                      <Route path="/progress" element={<Progress />} />
                      <Route path="/analytics" element={<Navigate to="/progress" replace />} />

                      {/* 7. Settings (Financial Preferences & Data Management) */}
                      <Route path="/settings" element={<Settings />} />
                      <Route path="/profile" element={<Navigate to="/settings" replace />} />
                      <Route path="/notifications" element={<Navigate to="/" replace />} />

                      {/* Catch-all fallback */}
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </PrivateRoute>
                }
              />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}
