import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, AlertTriangle, CheckCircle, Info, Sparkles, Loader2 } from "lucide-react";
import api from "@/lib/api";

export default function Notifications() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const res = await api.get("/notifications/");
      setNotifications(res.data?.results || res.data || []);
    } catch (err) {
      console.error("Failed to fetch notifications", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkRead = async (id: number) => {
    try {
      await api.patch(`/notifications/${id}/`, { is_read: true });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
    } catch (err) {
      console.error("Failed to mark as read", err);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "BUDGET_WARN":
      case "OVERSPEND":
        return <AlertTriangle className="w-4 h-4 text-[#D5A14C]" />;
      case "GOAL_MILESTONE":
        return <CheckCircle className="w-4 h-4 text-[#438568]" />;
      case "AI_INSIGHT":
        return <Sparkles className="w-4 h-4 text-[#315B43]" />;
      default:
        return <Info className="w-4 h-4 text-[#788078]" />;
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl">
      <div>
        <h1 className="text-[26px] font-bold text-[#26332C] tracking-tight leading-tight flex items-center gap-2">
          <Bell className="w-6 h-6 text-[#315B43]" />
          Notifications & Alerts
        </h1>
        <p className="text-xs text-[#788078] mt-0.5">
          Real-time updates on budget limits, abnormal outflows, and goal milestones
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center p-12 gap-2">
          <Loader2 className="w-6 h-6 animate-spin text-[#315B43]" />
          <span className="text-xs text-[#788078]">Loading notifications...</span>
        </div>
      ) : notifications.length > 0 ? (
        <div className="space-y-2.5">
          {notifications.map((n) => (
            <Card
              key={n.id}
              className={`p-3.5 rounded-xl border transition-all flex items-start justify-between gap-4 shadow-[0_1px_3px_rgba(0,0,0,0.03)] ${
                n.is_read
                  ? "bg-white border-[#E8E8DF] opacity-75"
                  : "bg-[#FAF9F5] border-[#E8E8DF]"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="p-1.5 rounded-lg bg-white border border-[#E8E8DF] shrink-0 mt-0.5">
                  {getIcon(n.notification_type)}
                </div>
                <div>
                  <h3 className="font-semibold text-xs text-[#26332C]">{n.title}</h3>
                  <p className="text-xs text-[#788078] mt-0.5 leading-relaxed">{n.message}</p>
                  <span className="text-[10px] text-[#788078] mt-1 block">
                    {new Date(n.created_at).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              </div>

              {!n.is_read && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleMarkRead(n.id)}
                  className="text-xs h-7 px-2.5 border-[#E8E8DF] text-[#26332C] hover:bg-white shrink-0"
                >
                  Mark as read
                </Button>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-8 text-center bg-white rounded-xl border border-[#E8E8DF]">
          <Bell className="w-8 h-8 text-[#B7C5B5] mx-auto mb-2" />
          <p className="text-xs font-semibold text-[#26332C]">All caught up</p>
          <p className="text-[11px] text-[#788078] mt-0.5">
            You do not have any pending financial warnings or limit threshold alerts.
          </p>
        </Card>
      )}
    </div>
  );
}
