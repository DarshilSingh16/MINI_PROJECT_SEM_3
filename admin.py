"""Admin registrations for SpendWise core models."""

from django.contrib import admin
from .models import (
    Category,
    Transaction,
    Budget,
    BudgetCategory,
    SavingsGoal,
    AIInsight,
    Notification,
    Article,
    SavedArticle,
)

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "user")
    search_fields = ("name", "user__email")
    list_filter = ("user",)

@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = ("date", "type", "amount", "category", "user")
    list_filter = ("type", "payment_method", "date", "user")
    search_fields = ("description", "user__email")

@admin.register(Budget)
class BudgetAdmin(admin.ModelAdmin):
    list_display = ("month", "user", "total_income_target", "total_savings_target")
    list_filter = ("month", "user")

@admin.register(BudgetCategory)
class BudgetCategoryAdmin(admin.ModelAdmin):
    list_display = ("budget", "category", "limit_amount")
    list_filter = ("budget", "category")

@admin.register(SavingsGoal)
class SavingsGoalAdmin(admin.ModelAdmin):
    list_display = ("name", "target_amount", "current_amount", "target_date", "user")
    list_filter = ("target_date", "user")
    search_fields = ("name", "user__email")

@admin.register(AIInsight)
class AIInsightAdmin(admin.ModelAdmin):
    list_display = ("insight_type", "user", "created_at")
    list_filter = ("insight_type", "user")
    search_fields = ("text",)

@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ("notif_type", "message", "is_read", "user", "created_at")
    list_filter = ("notif_type", "is_read", "user")
    search_fields = ("message",)

@admin.register(Article)
class ArticleAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "reading_time_min")
    search_fields = ("title", "category")

@admin.register(SavedArticle)
class SavedArticleAdmin(admin.ModelAdmin):
    list_display = ("user", "article", "is_completed", "saved_at")
    list_filter = ("is_completed", "user")
    search_fields = ("article__title", "user__email")
