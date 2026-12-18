"""DRF serializers for SpendWise core models."""

from rest_framework import serializers
from django.contrib.auth import get_user_model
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
    UserLessonProgress,
    UserHabit,
)

User = get_user_model()

# ---------------------------------------------------------------------------
# CategorySerializer
# ---------------------------------------------------------------------------
class _UserOwnedCreateMixin:
    """Attach the authenticated request user once unless already supplied via save(user=...)."""

    def create(self, validated_data):
        if "user" not in validated_data:
            request = self.context.get("request")
            if request and request.user and request.user.is_authenticated:
                validated_data["user"] = request.user
        return super().create(validated_data)


class CategorySerializer(_UserOwnedCreateMixin, serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "icon"]
        read_only_fields = ["id"]

    def update(self, instance, validated_data):
        return super().update(instance, validated_data)

# ---------------------------------------------------------------------------
# TransactionSerializer
# ---------------------------------------------------------------------------
class TransactionSerializer(_UserOwnedCreateMixin, serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    payment_method_display = serializers.CharField(source="get_payment_method_display", read_only=True)
    income_type_display = serializers.CharField(source="get_income_type_display", read_only=True)
    expense_classification_display = serializers.CharField(source="get_expense_classification_display", read_only=True)

    class Meta:
        model = Transaction
        fields = [
            "id",
            "category",
            "category_name",
            "type",
            "income_type",
            "income_type_display",
            "expense_classification",
            "expense_classification_display",
            "amount",
            "date",
            "description",
            "payment_method",
            "payment_method_display",
        ]
        read_only_fields = [
            "id",
            "category_name",
            "payment_method_display",
            "income_type_display",
            "expense_classification_display",
        ]


# ---------------------------------------------------------------------------
# BudgetSerializer
# ---------------------------------------------------------------------------
class BudgetCategoryNestedSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    spent_amount = serializers.SerializerMethodField()

    class Meta:
        model = BudgetCategory
        fields = ["id", "category", "category_name", "limit_amount", "spent_amount"]
        read_only_fields = ["id", "category_name", "spent_amount"]

    def get_spent_amount(self, obj):
        import calendar
        from datetime import date
        from django.db.models import Sum
        start_date = obj.budget.month
        _, last_day = calendar.monthrange(start_date.year, start_date.month)
        end_date = date(start_date.year, start_date.month, last_day)
        total = Transaction.objects.filter(
            user=obj.budget.user,
            category=obj.category,
            type="EX",
            date__gte=start_date,
            date__lte=end_date,
        ).aggregate(s=Sum("amount"))["s"]
        return float(total or 0.0)

class BudgetSerializer(_UserOwnedCreateMixin, serializers.ModelSerializer):
    category_limits = BudgetCategoryNestedSerializer(many=True, read_only=True)

    class Meta:
        model = Budget
        fields = ["id", "month", "total_income_target", "total_savings_target", "category_limits"]
        read_only_fields = ["id", "category_limits"]


# ---------------------------------------------------------------------------
# SavingsGoalSerializer
# ---------------------------------------------------------------------------
class SavingsGoalSerializer(_UserOwnedCreateMixin, serializers.ModelSerializer):
    progress_percent = serializers.FloatField(read_only=True)
    suggested_monthly_contribution = serializers.DecimalField(
        max_digits=12, decimal_places=2, read_only=True
    )

    class Meta:
        model = SavingsGoal
        fields = [
            "id",
            "name",
            "target_amount",
            "current_amount",
            "target_date",
            "progress_percent",
            "suggested_monthly_contribution",
        ]
        read_only_fields = ["id", "progress_percent", "suggested_monthly_contribution"]


# ---------------------------------------------------------------------------
# AIInsightSerializer
# ---------------------------------------------------------------------------
class AIInsightSerializer(_UserOwnedCreateMixin, serializers.ModelSerializer):
    class Meta:
        model = AIInsight
        fields = ["id", "insight_type", "text", "created_at"]
        read_only_fields = ["id", "created_at"]


# ---------------------------------------------------------------------------
# NotificationSerializer
# ---------------------------------------------------------------------------
class NotificationSerializer(_UserOwnedCreateMixin, serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ["id", "notif_type", "message", "is_read", "created_at"]
        read_only_fields = ["id", "created_at"]


# ---------------------------------------------------------------------------
# ArticleSerializer & SavedArticleSerializer
# ---------------------------------------------------------------------------
class ArticleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Article
        fields = ["id", "title", "url", "category", "reading_time_min"]
        read_only_fields = ["id"]

class SavedArticleSerializer(_UserOwnedCreateMixin, serializers.ModelSerializer):
    article_detail = ArticleSerializer(source="article", read_only=True)

    class Meta:
        model = SavedArticle
        fields = ["id", "article", "article_detail", "is_completed", "saved_at"]
        read_only_fields = ["id", "saved_at", "article_detail"]


# ---------------------------------------------------------------------------
# Learning Progress & Habit Serializers
# ---------------------------------------------------------------------------
class UserLessonProgressSerializer(_UserOwnedCreateMixin, serializers.ModelSerializer):
    class Meta:
        model = UserLessonProgress
        fields = [
            "id",
            "lesson_id",
            "is_completed",
            "quiz_score",
            "total_quiz_questions",
            "exercise_completed",
            "completed_at",
        ]
        read_only_fields = ["id", "completed_at"]


class UserHabitSerializer(_UserOwnedCreateMixin, serializers.ModelSerializer):
    is_completed_today = serializers.SerializerMethodField()

    class Meta:
        model = UserHabit
        fields = [
            "id",
            "habit_key",
            "title",
            "description",
            "streak_count",
            "last_completed_date",
            "is_completed_today",
            "updated_at",
        ]
        read_only_fields = ["id", "updated_at", "is_completed_today"]

    def get_is_completed_today(self, obj):
        from datetime import date
        return obj.last_completed_date == date.today()


