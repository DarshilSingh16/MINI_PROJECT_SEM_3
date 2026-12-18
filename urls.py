"""API URL configuration for SpendWise."""

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    CategoryViewSet,
    TransactionViewSet,
    BudgetViewSet,
    SavingsGoalViewSet,
    AIInsightViewSet,
    NotificationViewSet,
    ArticleViewSet,
    SavedArticleViewSet,
    GenerateInsightsView,
    GenerateBudgetView,
    AssistantChatView,
    DashboardSummaryView,
    ExportTransactionsCSVView,
    CheckOverspendingView,
    AutoCategorizeView,
    LearningProgressView,
    HabitTrackerView,
)

router = DefaultRouter()
router.register(r"categories", CategoryViewSet, basename="category")
router.register(r"transactions", TransactionViewSet, basename="transaction")
router.register(r"budgets", BudgetViewSet, basename="budget")
router.register(r"savings-goals", SavingsGoalViewSet, basename="savingsgoal")
router.register(r"ai-insights", AIInsightViewSet, basename="aiinsight")
router.register(r"notifications", NotificationViewSet, basename="notification")
router.register(r"articles", ArticleViewSet, basename="article")
router.register(r"saved-articles", SavedArticleViewSet, basename="savedarticle")

urlpatterns = [
    path("ai/insights/", GenerateInsightsView.as_view(), name="ai_insights"),
    path("ai/budget/", GenerateBudgetView.as_view(), name="ai_budget"),
    path("ai/chat/", AssistantChatView.as_view(), name="ai_chat"),
    path("analytics/dashboard/", DashboardSummaryView.as_view(), name="dashboard_summary"),
    path("transactions/export-csv/", ExportTransactionsCSVView.as_view(), name="export_transactions_csv"),
    path("learning/progress/", LearningProgressView.as_view(), name="learning_progress"),
    path("habits/", HabitTrackerView.as_view(), name="habits"),
    path("budgets/check-overspending/", CheckOverspendingView.as_view(), name="check_overspending"),
    path("categories/auto-categorize/", AutoCategorizeView.as_view(), name="auto_categorize"),
    path("", include(router.urls)),
]
