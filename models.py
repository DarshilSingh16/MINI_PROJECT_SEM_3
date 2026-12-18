"""Core data models for SpendWise.

All models are scoped to a single user – every model has a foreign key to the custom
`users.User` model and the default manager filters on `user` where appropriate.
"""

from django.db import models
from django.conf import settings
from decimal import Decimal

# ---------------------------------------------------------------------------
# Category
# ---------------------------------------------------------------------------
class Category(models.Model):
    """Expense/Income category.

    Users can create their own categories; a small set of defaults will be seeded
    later (Food, Shopping, Transportation, etc.).
    """

    name = models.CharField(max_length=50)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="categories")
    # Optional icon name from Lucide – stored for UI rendering.
    icon = models.CharField(max_length=30, blank=True)

    class Meta:
        unique_together = ("user", "name")
        ordering = ["name"]

    def __str__(self) -> str:
        return self.name

# ---------------------------------------------------------------------------
# Transaction
# ---------------------------------------------------------------------------
class Transaction(models.Model):
    """Financial transaction – either income or expense.

    ``type`` is stored as a small choice – ``IN`` for income, ``EX`` for expense.
    ``payment_method`` uses a small enumeration that matches the UI spec.
    """

    TYPE_CHOICES = [
        ("IN", "Income"),
        ("EX", "Expense"),
    ]

    INCOME_TYPE_CHOICES = [
        ("MONTHLY", "Monthly Base / Salary"),
        ("EXTRA", "Extra Income"),
    ]

    PAYMENT_METHOD_CHOICES = [
        ("CASH", "Cash"),
        ("UPI", "UPI"),
        ("CC", "Credit Card"),
        ("DC", "Debit Card"),
        ("BANK", "Bank Transfer"),
    ]

    CLASSIFICATION_CHOICES = [
        ("NEEDS", "Needs (Essential)"),
        ("WANTS", "Wants (Discretionary)"),
        ("SAVINGS", "Savings & Investments"),
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="transactions")
    category = models.ForeignKey(Category, on_delete=models.SET_NULL, null=True, blank=True, related_name="transactions")
    type = models.CharField(max_length=2, choices=TYPE_CHOICES)
    income_type = models.CharField(
        max_length=10,
        choices=INCOME_TYPE_CHOICES,
        default="MONTHLY",
        blank=True,
        null=True,
    )
    expense_classification = models.CharField(
        max_length=10,
        choices=CLASSIFICATION_CHOICES,
        blank=True,
        null=True,
        default=None,
    )
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    date = models.DateField()
    description = models.TextField(blank=True)
    payment_method = models.CharField(max_length=5, choices=PAYMENT_METHOD_CHOICES, default="CASH")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-date", "-created_at"]

    def __str__(self) -> str:
        sign = "+" if self.type == "IN" else "-"
        return f"{self.date} {sign}{self.amount} ({self.category})"

# ---------------------------------------------------------------------------
# Budget & BudgetCategory
# ---------------------------------------------------------------------------
class Budget(models.Model):
    """Monthly budget container.

    ``month`` stores the first day of the month (e.g., 2024‑07‑01) – it is used as a
    unique identifier together with the user.
    """

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="budgets")
    month = models.DateField()
    # Optional overall target values – the per‑category limits are stored in
    # ``BudgetCategory``.
    total_income_target = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal("0.00"))
    total_savings_target = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal("0.00"))

    class Meta:
        unique_together = ("user", "month")
        ordering = ["-month"]

    def __str__(self) -> str:
        return f"Budget {self.month:%Y-%m} for {self.user.email}"

class BudgetCategory(models.Model):
    """Budget limit for a specific category within a month."""

    budget = models.ForeignKey(Budget, on_delete=models.CASCADE, related_name="category_limits")
    category = models.ForeignKey(Category, on_delete=models.CASCADE)
    limit_amount = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal("0.00"))

    class Meta:
        unique_together = ("budget", "category")
        ordering = ["category__name"]

    def __str__(self) -> str:
        return f"{self.category.name}: {self.limit_amount}"

# ---------------------------------------------------------------------------
# Savings Goal
# ---------------------------------------------------------------------------
class SavingsGoal(models.Model):
    """User‑defined savings goal.

    ``progress`` is calculated on the fly – we store the current saved amount and
    the target amount/date; the UI can compute the percentage.
    """

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="savings_goals")
    name = models.CharField(max_length=100)
    target_amount = models.DecimalField(max_digits=12, decimal_places=2)
    current_amount = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal("0.00"))
    target_date = models.DateField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["target_date"]

    def __str__(self) -> str:
        return f"{self.name} ({self.target_amount})"

    @property
    def progress_percent(self) -> float:
        if self.target_amount == 0:
            return 0.0
        return float(self.current_amount / self.target_amount * 100)

    @property
    def months_remaining(self) -> int:
        from datetime import date
        today = date.today()
        diff = (self.target_date.year - today.year) * 12 + (self.target_date.month - today.month)
        return max(diff, 0)

    @property
    def suggested_monthly_contribution(self) -> Decimal:
        if self.months_remaining == 0:
            return Decimal("0.00")
        remaining = self.target_amount - self.current_amount
        if remaining <= 0:
            return Decimal("0.00")
        return (remaining / self.months_remaining).quantize(Decimal("0.01"))

# ---------------------------------------------------------------------------
# AI Insight
# ---------------------------------------------------------------------------
class AIInsight(models.Model):
    """AI‑generated observation linked to a user.

    ``insight_type`` can be used for filtering (e.g., *spending_trend*, *budget_alert*).
    """

    INSIGHT_TYPE_CHOICES = [
        ("SPEND_TREND", "Spending Trend"),
        ("BUDGET_ALERT", "Budget Alert"),
        ("SAVINGS_OPP", "Savings Opportunity"),
        ("UNUSUAL_TX", "Unusual Transaction"),
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="ai_insights")
    insight_type = models.CharField(max_length=20, choices=INSIGHT_TYPE_CHOICES)
    text = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.get_insight_type_display()} @ {self.created_at:%Y-%m-%d}"

# ---------------------------------------------------------------------------
# Notification
# ---------------------------------------------------------------------------
class Notification(models.Model):
    """In‑app notification for a user."""

    NOTIF_TYPE_CHOICES = [
        ("BUDGET", "Budget"),
        ("GOAL", "Savings Goal"),
        ("AI", "AI Insight"),
        ("TRANSACTION", "Transaction"),
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="notifications")
    notif_type = models.CharField(max_length=20, choices=NOTIF_TYPE_CHOICES)
    message = models.CharField(max_length=255)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        status = "(read)" if self.is_read else "(unread)"
        return f"[{self.get_notif_type_display()}] {self.message} {status}"

# ---------------------------------------------------------------------------
# Article & SavedArticle (Learning Hub)
# ---------------------------------------------------------------------------
class Article(models.Model):
    """Reference article for the Learning Hub.

    The content lives externally – we only store meta‑data.
    """

    title = models.CharField(max_length=200)
    url = models.URLField()
    category = models.CharField(max_length=50, blank=True)
    reading_time_min = models.PositiveSmallIntegerField(help_text="Estimated reading time in minutes")

    def __str__(self) -> str:
        return self.title

class SavedArticle(models.Model):
    """User‑specific bookmark of an article."""

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="saved_articles")
    article = models.ForeignKey(Article, on_delete=models.CASCADE)
    saved_at = models.DateTimeField(auto_now_add=True)
    is_completed = models.BooleanField(default=False)

    class Meta:
        unique_together = ("user", "article")
        ordering = ["-saved_at"]

    def __str__(self) -> str:
        status = "✓" if self.is_completed else "✗"
        return f"{self.article.title} [{status}]"

# ---------------------------------------------------------------------------
# UserLessonProgress (Financial Literacy Learning Center)
# ---------------------------------------------------------------------------
class UserLessonProgress(models.Model):
    """Tracks a user's progress through structured curriculum lessons and quizzes."""

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="lesson_progress")
    lesson_id = models.CharField(max_length=100)  # e.g., "mod1-les1"
    is_completed = models.BooleanField(default=False)
    quiz_score = models.PositiveSmallIntegerField(default=0)
    total_quiz_questions = models.PositiveSmallIntegerField(default=0)
    exercise_completed = models.BooleanField(default=False)
    completed_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("user", "lesson_id")
        ordering = ["-completed_at"]

    def __str__(self) -> str:
        return f"{self.user.email} - {self.lesson_id} (Score: {self.quiz_score}/{self.total_quiz_questions})"

# ---------------------------------------------------------------------------
# UserHabit (Smart Financial Habit Building)
# ---------------------------------------------------------------------------
class UserHabit(models.Model):
    """Tracks financial habit routines and streaks."""

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="habits")
    habit_key = models.CharField(max_length=50)  # e.g., "LOG_EXPENSES", "REVIEW_WEEKLY", "SAVE_FIRST"
    title = models.CharField(max_length=150)
    description = models.CharField(max_length=255, blank=True)
    streak_count = models.PositiveIntegerField(default=0)
    last_completed_date = models.DateField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("user", "habit_key")
        ordering = ["habit_key"]

    def __str__(self) -> str:
        return f"{self.user.email} - {self.title} (Streak: {self.streak_count})"

