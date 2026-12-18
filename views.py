"""API viewsets and analytics endpoints for SpendWise core resources.

All viewsets enforce ``IsAuthenticated`` and filter by the requesting user.
"""

import csv
import calendar
from datetime import date, timedelta
from decimal import Decimal
from django.utils import timezone

from django.http import HttpResponse
from django.db.models import Sum, Count, Q, Avg, Max
from rest_framework import viewsets, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.decorators import action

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
from .serializers import (
    CategorySerializer,
    TransactionSerializer,
    BudgetSerializer,
    SavingsGoalSerializer,
    AIInsightSerializer,
    NotificationSerializer,
    ArticleSerializer,
    SavedArticleSerializer,
    UserLessonProgressSerializer,
    UserHabitSerializer,
)
from .services.ai import generate_insights, generate_budget, ask_financial_assistant

def check_user_overspending(user):
    """Utility to evaluate all category budgets against actual expenses for current month.
    Generates notifications when threshold is reached or exceeded.
    """
    today = date.today()
    month_start = today.replace(day=1)
    _, last_day = calendar.monthrange(today.year, today.month)
    month_end = date(today.year, today.month, last_day)

    budget = Budget.objects.filter(user=user, month=month_start).first()
    if not budget:
        return {
            "has_overspent": False,
            "has_warnings": False,
            "overspent_categories": [],
            "warning_categories": [],
            "all_categories": [],
        }

    overspent = []
    warnings = []
    all_limits = []

    for limit_obj in budget.category_limits.select_related("category").all():
        cat = limit_obj.category
        limit_val = float(limit_obj.limit_amount)
        if limit_val <= 0:
            continue

        spent_val = float(
            Transaction.objects.filter(
                user=user,
                category=cat,
                type="EX",
                date__gte=month_start,
                date__lte=month_end,
            ).aggregate(s=Sum("amount"))["s"] or Decimal("0.00")
        )

        pct = round((spent_val / limit_val) * 100, 1) if limit_val > 0 else 0
        cat_info = {
            "category_id": cat.id,
            "category_name": cat.name,
            "limit": limit_val,
            "spent": spent_val,
            "percentage": pct,
            "overspent_amount": round(max(0, spent_val - limit_val), 2),
        }
        all_limits.append(cat_info)

        now = timezone.now()
        if spent_val > limit_val:
            overspent.append(cat_info)
            # Create in-app alert if not already sent today
            recent_exceeded = Notification.objects.filter(
                user=user,
                notif_type="BUDGET",
                message__icontains=f"Budget Exceeded: {cat.name}",
                created_at__gte=now - timedelta(days=1),
            ).first()
            if not recent_exceeded:
                Notification.objects.create(
                    user=user,
                    notif_type="BUDGET",
                    message=f"Budget Exceeded: {cat.name}. You have spent ₹{spent_val:,.0f} of your ₹{limit_val:,.0f} limit ({pct}% consumed).",
                )
        elif pct >= 80:
            warnings.append(cat_info)
            recent_warn = Notification.objects.filter(
                user=user,
                notif_type="BUDGET",
                message__icontains=f"Budget Warning: {cat.name}",
                created_at__gte=now - timedelta(days=1),
            ).first()
            if not recent_warn:
                Notification.objects.create(
                    user=user,
                    notif_type="BUDGET",
                    message=f"Budget Warning: {cat.name}. You have consumed {pct}% of your {cat.name} budget (₹{spent_val:,.0f} / ₹{limit_val:,.0f}).",
                )

    return {
        "has_overspent": len(overspent) > 0,
        "has_warnings": len(warnings) > 0,
        "overspent_categories": overspent,
        "warning_categories": warnings,
        "all_categories": all_limits,
    }


class UserOwnedMixin:
    def get_queryset(self):
        return super().get_queryset().filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class CategoryViewSet(UserOwnedMixin, viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.IsAuthenticated]


class TransactionViewSet(UserOwnedMixin, viewsets.ModelViewSet):
    queryset = Transaction.objects.select_related("category").all()
    serializer_class = TransactionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        tx = serializer.save(user=self.request.user)
        # Check if this expense pushed any category into warning or overspent
        if tx.type == "EX":
            check_user_overspending(self.request.user)

    def get_queryset(self):
        qs = super().get_queryset()
        category = self.request.query_params.get("category")
        tx_type = self.request.query_params.get("type")
        start_date = self.request.query_params.get("start_date")
        end_date = self.request.query_params.get("end_date")
        search = self.request.query_params.get("search")

        if category:
            qs = qs.filter(category_id=category)
        if tx_type:
            qs = qs.filter(type=tx_type)
        if start_date:
            qs = qs.filter(date__gte=start_date)
        if end_date:
            qs = qs.filter(date__lte=end_date)
        if search:
            qs = qs.filter(Q(description__icontains=search) | Q(category__name__icontains=search))
        return qs


class BudgetViewSet(UserOwnedMixin, viewsets.ModelViewSet):
    queryset = Budget.objects.prefetch_related("category_limits__category").all()
    serializer_class = BudgetSerializer
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=False, methods=["post"], url_path="set-limits")
    def set_limits(self, request):
        """Update overall targets and category limits for current month."""
        month_str = request.data.get("month")
        if month_str:
            try:
                month_date = date.fromisoformat(month_str).replace(day=1)
            except Exception:
                month_date = date.today().replace(day=1)
        else:
            month_date = date.today().replace(day=1)

        budget, _ = Budget.objects.get_or_create(user=request.user, month=month_date)

        if "total_savings_target" in request.data:
            budget.total_savings_target = Decimal(str(request.data["total_savings_target"]))
        if "total_income_target" in request.data:
            budget.total_income_target = Decimal(str(request.data["total_income_target"]))
        budget.save()

        # Update limits array: [{"category_id": 1, "limit_amount": 5000}, ...]
        category_limits = request.data.get("category_limits", [])
        for item in category_limits:
            cat_id = item.get("category_id")
            limit_val = Decimal(str(item.get("limit_amount", 0)))
            if cat_id:
                cat = Category.objects.filter(user=request.user, id=cat_id).first()
                if cat:
                    BudgetCategory.objects.update_or_create(
                        budget=budget,
                        category=cat,
                        defaults={"limit_amount": limit_val},
                    )

        check_user_overspending(request.user)
        return Response(BudgetSerializer(budget).data, status=status.HTTP_200_OK)


class SavingsGoalViewSet(UserOwnedMixin, viewsets.ModelViewSet):
    queryset = SavingsGoal.objects.all()
    serializer_class = SavingsGoalSerializer
    permission_classes = [permissions.IsAuthenticated]


class AIInsightViewSet(UserOwnedMixin, viewsets.ReadOnlyModelViewSet):
    queryset = AIInsight.objects.all()
    serializer_class = AIInsightSerializer
    permission_classes = [permissions.IsAuthenticated]


class NotificationViewSet(UserOwnedMixin, viewsets.ModelViewSet):
    queryset = Notification.objects.all()
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]


class ArticleViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Article.objects.all()
    serializer_class = ArticleSerializer
    permission_classes = [permissions.IsAuthenticated]


class SavedArticleViewSet(UserOwnedMixin, viewsets.ModelViewSet):
    queryset = SavedArticle.objects.select_related("article").all()
    serializer_class = SavedArticleSerializer
    permission_classes = [permissions.IsAuthenticated]


# ---------------------------------------------------------------------------
# Dedicated AI & Overspending Endpoints
# ---------------------------------------------------------------------------
class GenerateInsightsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        insights = generate_insights(request.user)
        created = [
            AIInsight.objects.create(user=request.user, insight_type="SPEND_TREND", text=txt)
            for txt in insights
        ]
        serializer = AIInsightSerializer(created, many=True)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class GenerateBudgetView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        target_savings = request.data.get("target_savings")
        if target_savings is None:
            target_savings = float(getattr(request.user, "default_savings_target", 5000.0))
        else:
            try:
                target_savings = float(target_savings)
            except (TypeError, ValueError):
                target_savings = 5000.0

        budget_dict = generate_budget(request.user, target_savings)
        month_start = date.today().replace(day=1)
        budget, _ = Budget.objects.get_or_create(user=request.user, month=month_start)
        budget.total_savings_target = Decimal(str(target_savings))
        budget.save()

        BudgetCategory.objects.filter(budget=budget).delete()

        for cat_name, amount in budget_dict.items():
            category, _ = Category.objects.get_or_create(user=request.user, name=cat_name)
            BudgetCategory.objects.create(budget=budget, category=category, limit_amount=amount)

        check_user_overspending(request.user)
        serializer = BudgetSerializer(budget)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class AssistantChatView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        question = request.data.get("question", "").strip()
        mode = request.data.get("mode", "auto")
        if not question:
            return Response({"error": "Question is required"}, status=status.HTTP_400_BAD_REQUEST)
        res = ask_financial_assistant(request.user, question, mode=mode)
        return Response({
            "question": question,
            "answer": res["answer"],
            "mode": res["mode_detected"],
            "suggested_topics": res["suggested_topics"],
        })


class CheckOverspendingView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        result = check_user_overspending(request.user)
        return Response(result, status=status.HTTP_200_OK)


class AutoCategorizeView(APIView):
    """Intelligently detects suggested category and transaction type from a description."""
    permission_classes = [permissions.IsAuthenticated]

    KEYWORD_MAP = {
        "Food": [
            "swiggy", "zomato", "restaurant", "lunch", "dinner", "breakfast", "cafe",
            "coffee", "starbucks", "tea", "chai", "groceries", "grocery", "blinkit",
            "zepto", "instamart", "supermarket", "fruits", "vegetables", "milk", "pizza",
            "burger", "mcdonalds", "subway", "dominos", "biryani", "food", "dining", "snack"
        ],
        "Transportation": [
            "uber", "ola", "rapido", "auto", "taxi", "cab", "metro", "bus", "train",
            "flight", "indigo", "air", "petrol", "fuel", "diesel", "cng", "parking",
            "toll", "fastag"
        ],
        "Shopping": [
            "amazon", "flipkart", "myntra", "meesho", "clothes", "shoes", "zara",
            "h&m", "nike", "adidas", "shopping", "electronics", "gadget", "watch",
            "cosmetics", "tshirt", "jeans"
        ],
        "Bills": [
            "electricity", "bescom", "power", "water", "gas", "lpg", "cylinder",
            "recharge", "jio", "airtel", "vi", "wifi", "broadband", "maintenance",
            "bill", "rent agreement", "utility"
        ],
        "Rent": [
            "rent", "house rent", "flat rent", "pg", "landlord", "hostel", "lease"
        ],
        "Entertainment": [
            "netflix", "spotify", "prime", "hotstar", "youtube", "movie", "cinema",
            "pvr", "inox", "game", "steam", "playstation", "party", "club", "drinks", "concert"
        ],
        "Healthcare": [
            "hospital", "clinic", "doctor", "consultation", "pharmacy", "medicine",
            "apollo", "1mg", "pharmeasy", "dentist", "dental", "blood test", "lab", "gym", "fitness"
        ],
        "Education": [
            "tuition", "course", "udemy", "coursera", "book", "books", "college",
            "school", "exam fee", "classes", "stationery"
        ],
    }

    INCOME_KEYWORDS = [
        "salary", "bonus", "dividend", "interest", "stipend", "freelance", "refund", "cashback", "deposit", "inflow"
    ]

    def post(self, request):
        description = request.data.get("description", "").lower().strip()
        if not description:
            return Response({"suggested_type": "EX", "category_id": None, "category_name": None})

        # Check for income first
        is_income = any(w in description for w in self.INCOME_KEYWORDS)
        suggested_type = "IN" if is_income else "EX"
        suggested_income_type = "EXTRA" if any(w in description for w in ["bonus", "freelance", "dividend", "interest", "cashback", "refund", "gift", "gig", "crypto", "extra", "side"]) else "MONTHLY"

        # Check category match
        matched_cat_name = None
        for cat_name, keywords in self.KEYWORD_MAP.items():
            if any(k in description for k in keywords):
                matched_cat_name = cat_name
                break

        # Suggest classification
        suggested_classification = "WANTS"
        if matched_cat_name in ["Rent", "Food", "Bills", "Healthcare", "Education", "Transportation"]:
            suggested_classification = "NEEDS"
        elif matched_cat_name in ["Shopping", "Entertainment", "Others"]:
            suggested_classification = "WANTS"
        elif any(w in description for w in ["sip", "mutual", "fund", "invest", "gold", "fd", "savings", "ppf", "emergency"]):
            suggested_classification = "SAVINGS"

        user_cat = None
        if matched_cat_name:
            user_cat = Category.objects.filter(user=request.user, name__iexact=matched_cat_name).first()
            if not user_cat:
                user_cat = Category.objects.create(user=request.user, name=matched_cat_name)

        return Response({
            "suggested_type": suggested_type,
            "suggested_income_type": suggested_income_type,
            "suggested_classification": suggested_classification,
            "category_id": user_cat.id if user_cat else None,
            "category_name": user_cat.name if user_cat else matched_cat_name,
        })


# ---------------------------------------------------------------------------
# Financial Literacy Learning Progress
# ---------------------------------------------------------------------------
class LearningProgressView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        progress_items = UserLessonProgress.objects.filter(user=request.user)
        serializer = UserLessonProgressSerializer(progress_items, many=True)
        completed_count = progress_items.filter(is_completed=True).count()
        total_questions = sum(p.total_quiz_questions for p in progress_items)
        total_score = sum(p.quiz_score for p in progress_items)
        quiz_avg = round((total_score / total_questions) * 100, 1) if total_questions > 0 else 0.0

        return Response({
            "items": serializer.data,
            "completed_count": completed_count,
            "total_lessons": 18,
            "completion_percentage": round((completed_count / 18) * 100, 1),
            "quiz_average": quiz_avg,
        })

    def post(self, request):
        lesson_id = request.data.get("lesson_id")
        if not lesson_id:
            return Response({"error": "lesson_id is required"}, status=status.HTTP_400_BAD_REQUEST)

        is_completed = request.data.get("is_completed", True)
        quiz_score = int(request.data.get("quiz_score", 0))
        total_quiz_questions = int(request.data.get("total_quiz_questions", 0))
        exercise_completed = bool(request.data.get("exercise_completed", False))

        progress, created = UserLessonProgress.objects.get_or_create(
            user=request.user,
            lesson_id=lesson_id,
        )
        progress.is_completed = is_completed
        if quiz_score > progress.quiz_score:
            progress.quiz_score = quiz_score
        if total_quiz_questions > progress.total_quiz_questions:
            progress.total_quiz_questions = total_quiz_questions
        if exercise_completed:
            progress.exercise_completed = True
        progress.save()

        return Response(UserLessonProgressSerializer(progress).data, status=status.HTTP_200_OK)


# ---------------------------------------------------------------------------
# Smart Financial Habits Tracker
# ---------------------------------------------------------------------------
DEFAULT_HABITS = [
    {
        "habit_key": "RECORD_EXPENSES",
        "title": "Log Daily Expenses",
        "description": "Record all cash, UPI, and card spends regularly to keep your ledger accurate.",
    },
    {
        "habit_key": "REVIEW_WEEKLY",
        "title": "Weekly Spending Reflection",
        "description": "Examine discretionary spending versus essential needs once a week.",
    },
    {
        "habit_key": "SAVE_FIRST",
        "title": "Pay Yourself First",
        "description": "Allocate at least 20% to savings as soon as salary or income is credited.",
    },
    {
        "habit_key": "IMPULSE_PAUSE",
        "title": "24-Hour Purchase Pause",
        "description": "Wait 24 hours before making unplanned discretionary purchases over ₹1,000.",
    },
    {
        "habit_key": "EMERGENCY_BUFFER",
        "title": "Build Emergency Shield",
        "description": "Consistently contribute towards 3 to 6 months of mandatory living expenses.",
    },
]

class HabitTrackerView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        today = date.today()
        # Seed user habits if missing
        for h in DEFAULT_HABITS:
            UserHabit.objects.get_or_create(
                user=request.user,
                habit_key=h["habit_key"],
                defaults={"title": h["title"], "description": h["description"]}
            )

        habits = UserHabit.objects.filter(user=request.user).order_by("habit_key")
        serializer = UserHabitSerializer(habits, many=True)

        # Weekly reflection calculation
        txs = Transaction.objects.filter(user=request.user, type="EX")
        this_week_start = today - timedelta(days=today.weekday())
        last_week_start = this_week_start - timedelta(days=7)

        this_week_wants = txs.filter(
            date__gte=this_week_start,
            date__lte=today,
            expense_classification="WANTS"
        ).aggregate(s=Sum("amount"))["s"] or Decimal("0.00")

        last_week_wants = txs.filter(
            date__gte=last_week_start,
            date__lt=this_week_start,
            expense_classification="WANTS"
        ).aggregate(s=Sum("amount"))["s"] or Decimal("0.00")

        if last_week_wants > 0:
            diff = float(last_week_wants - this_week_wants)
            if diff > 0:
                reflection = f"This week you spent ₹{diff:,.0f} less on discretionary wants compared to last week. Excellent financial awareness!"
            elif diff < 0:
                reflection = f"Discretionary wants are ₹{abs(diff):,.0f} higher than last week. Consider applying the 24-hour pause before new purchases."
            else:
                reflection = "Your discretionary spending remained balanced with last week's pace."
        else:
            reflection = "Keep tracking expenses in My Money to unlock weekly spending comparisons and habit reflections."

        return Response({
            "habits": serializer.data,
            "weekly_reflection": reflection,
        })

    def post(self, request):
        habit_key = request.data.get("habit_key")
        if not habit_key:
            return Response({"error": "habit_key required"}, status=status.HTTP_400_BAD_REQUEST)

        today = date.today()
        habit = UserHabit.objects.filter(user=request.user, habit_key=habit_key).first()
        if not habit:
            return Response({"error": "Habit not found"}, status=status.HTTP_404_NOT_FOUND)

        if habit.last_completed_date == today:
            habit.last_completed_date = today - timedelta(days=1)
            habit.streak_count = max(0, habit.streak_count - 1)
        else:
            yesterday = today - timedelta(days=1)
            if habit.last_completed_date == yesterday:
                habit.streak_count += 1
            else:
                habit.streak_count = 1
            habit.last_completed_date = today

        habit.save()
        return Response(UserHabitSerializer(habit).data, status=status.HTTP_200_OK)


# ---------------------------------------------------------------------------
# Financial Awareness Dashboard Summary
# ---------------------------------------------------------------------------
FINANCIAL_TIPS = [
    {
        "id": 1,
        "concept": "Inflation & Purchasing Power",
        "title": "Why Cash in Savings Accounts Slowly Shrinks",
        "explanation": "Inflation is the steady rise in prices over time. When inflation is 6% per year and your savings account yields 3%, your idle cash effectively loses 3% of purchasing power annually.",
        "example": "A meal costing ₹200 today will cost approx ₹268 in 5 years. Idle money must be invested to outpace inflation.",
        "lesson_link": "/learn?mod=5&les=2",
    },
    {
        "id": 2,
        "concept": "The 50/30/20 Budgeting Rule",
        "title": "A Beginner-Friendly Framework for Income Allocation",
        "explanation": "Divide your monthly take-home pay into 50% for mandatory Needs (rent, groceries, bills), 30% for discretionary Wants (dining, hobbies), and 20% for Savings and debt repayment.",
        "example": "On a ₹40,000 monthly stipend or salary: ₹20,000 to needs, ₹12,000 to wants, and ₹8,000 directly into savings and investments.",
        "lesson_link": "/learn?mod=2&les=2",
    },
    {
        "id": 3,
        "concept": "Emergency Fund Building",
        "title": "Your Financial Shock Absorber",
        "explanation": "An emergency fund protects you from unexpected expenses—like medical bills or sudden job gaps—without having to take high-interest loans or liquidating long-term investments.",
        "example": "If your mandatory monthly expenses are ₹18,000, target ₹54,000 (3 months) in a high-yield liquid account.",
        "lesson_link": "/learn?mod=3&les=2",
    },
    {
        "id": 4,
        "concept": "The Power of Compound Interest",
        "title": "How Small Consistent SIPs Turn into Large Wealth",
        "explanation": "Compound interest generates returns not just on your initial capital, but also on past accumulated gains. The earlier you start, the more dramatic the snowball effect.",
        "example": "Investing ₹3,000/month for 20 years at 12% annual return turns ₹7.2 Lakhs of contributions into over ₹30 Lakhs.",
        "lesson_link": "/learn?mod=3&les=4",
    },
    {
        "id": 5,
        "concept": "Credit Card Minimum Due Trap",
        "title": "Why Paying Only 5% Minimum Due Destroys Wealth",
        "explanation": "Paying only the Minimum Amount Due keeps the card active but charges 36% to 44% annualized interest on the remaining balance from the exact transaction date.",
        "example": "An unpaid ₹25,000 balance paid via minimum dues alone can take 6+ years and ₹18,000+ in pure interest to clear.",
        "lesson_link": "/learn?mod=4&les=4",
    },
    {
        "id": 6,
        "concept": "Saving vs. Investing",
        "title": "Capital Preservation vs. Wealth Accumulation",
        "explanation": "Saving protects capital for short-term needs (next 1–2 years), while investing puts money into productive assets (index funds, equity) to grow real wealth over 5+ years.",
        "example": "Keep your upcoming semester fees in a bank FD; invest your long-term retirement or wealth goals in diversified mutual funds.",
        "lesson_link": "/learn?mod=5&les=1",
    },
    {
        "id": 7,
        "concept": "Recognizing Digital Payment Scams",
        "title": "UPI Pin is ONLY for Sending Money",
        "explanation": "Never enter your UPI MPIN when receiving money or scanning a refund QR code. Entering your PIN always deducts funds from your bank account.",
        "example": "If someone on OLX claims 'scan this QR to receive advance payment', it is a fraud attempt. You never enter a PIN to receive.",
        "lesson_link": "/learn?mod=6&les=3",
    },
]

class DashboardSummaryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        txs = Transaction.objects.filter(user=user)

        total_income = txs.filter(type="IN").aggregate(s=Sum("amount"))["s"] or Decimal("0.00")
        monthly_income_total = txs.filter(type="IN", income_type="MONTHLY").aggregate(s=Sum("amount"))["s"] or Decimal("0.00")
        extra_income_total = txs.filter(type="IN", income_type="EXTRA").aggregate(s=Sum("amount"))["s"] or Decimal("0.00")
        total_expense = txs.filter(type="EX").aggregate(s=Sum("amount"))["s"] or Decimal("0.00")
        savings = total_income - total_expense
        savings_rate = round(float((savings / total_income) * 100), 1) if total_income > 0 else 0.0

        # Classification Analysis (Needs vs Wants vs Savings)
        expense_txs = txs.filter(type="EX").select_related("category")
        needs_sum = Decimal("0.00")
        wants_sum = Decimal("0.00")
        savings_invest_sum = Decimal("0.00")

        NEEDS_CATS = {"rent", "food", "bills", "healthcare", "education", "transportation", "groceries", "utility"}
        SAVINGS_CATS = {"savings", "investment", "mutual fund", "sip", "emergency fund", "fd", "ppf"}

        for t in expense_txs:
            c_name = (t.category.name if t.category else "").lower()
            if t.expense_classification == "NEEDS" or (not t.expense_classification and c_name in NEEDS_CATS):
                needs_sum += t.amount
            elif t.expense_classification == "SAVINGS" or (not t.expense_classification and c_name in SAVINGS_CATS):
                savings_invest_sum += t.amount
            else:
                wants_sum += t.amount

        exp_total_float = float(total_expense) or 1.0
        needs_pct = round(float(needs_sum) / exp_total_float * 100, 1)
        wants_pct = round(float(wants_sum) / exp_total_float * 100, 1)
        savings_invest_pct = round(float(savings_invest_sum) / exp_total_float * 100, 1)

        # Month-over-month comparison
        today = date.today()
        current_month_start = today.replace(day=1)
        prev_month_end = current_month_start - timedelta(days=1)
        prev_month_start = prev_month_end.replace(day=1)

        current_month_expense = txs.filter(
            type="EX",
            date__gte=current_month_start,
            date__lte=today,
        ).aggregate(s=Sum("amount"))["s"] or Decimal("0.00")

        prev_month_expense = txs.filter(
            type="EX",
            date__gte=prev_month_start,
            date__lte=prev_month_end,
        ).aggregate(s=Sum("amount"))["s"] or Decimal("0.00")

        diff_amt = float(current_month_expense - prev_month_expense)
        diff_pct = round((diff_amt / float(prev_month_expense) * 100), 1) if prev_month_expense > 0 else 0.0

        if prev_month_expense > 0:
            if diff_amt < 0:
                month_comparison_note = f"You spent ₹{abs(diff_amt):,.0f} less than last month at this point ({abs(diff_pct)}% reduction). Great pacing!"
            elif diff_amt > 0:
                month_comparison_note = f"Outflow is ₹{diff_amt:,.0f} higher than last month ({diff_pct}% increase). Watch discretionary wants."
            else:
                month_comparison_note = "Your spending is tracking exactly in line with last month."
        else:
            month_comparison_note = "Tracking active for current month. Continued logging unlocks deeper historical comparisons."

        # Extra income recent records
        extra_income_recent = TransactionSerializer(
            txs.filter(type="IN", income_type="EXTRA").select_related("category")[:5],
            many=True
        ).data

        # Expense breakdown by category
        cat_data = (
            txs.filter(type="EX")
            .values("category__name")
            .annotate(total=Sum("amount"))
            .order_by("-total")
        )
        expense_by_category = [
            {"name": item["category__name"] or "Uncategorized", "value": float(item["total"])}
            for item in cat_data
        ]
        top_category = expense_by_category[0] if expense_by_category else None

        # Recent 6 transactions
        recent_txs = TransactionSerializer(txs.select_related("category")[:6], many=True).data

        # Overspending check
        overspending_data = check_user_overspending(user)

        # Budget object & savings target
        month_start = date.today().replace(day=1)
        budget = Budget.objects.filter(user=user, month=month_start).first()
        current_savings_target = float(budget.total_savings_target) if budget else float(getattr(user, "default_savings_target", 5000.0))
        default_savings_target = float(getattr(user, "default_savings_target", 5000.0))

        # Financial Tip of the Day (rotating deterministically by day)
        day_index = today.toordinal() % len(FINANCIAL_TIPS)
        tip_of_the_day = FINANCIAL_TIPS[day_index]

        # Your Next Financial Step (Data-Driven Dynamic Recommendations)
        next_steps = []
        if not budget or budget.category_limits.count() == 0:
            next_steps.append({
                "id": "step_budget",
                "title": "Set a Monthly Budget",
                "description": "You haven't allocated category spending limits for this month. Start by capping discretionary wants.",
                "action_label": "Create Budget",
                "link": "/budget-goals",
            })

        if savings_rate < 15 and float(total_income) > 0:
            next_steps.append({
                "id": "step_savings_rate",
                "title": "Boost Your Savings Rate",
                "description": f"Your current savings rate is {savings_rate}%. Trim 10% from discretionary wants to move towards the 20% benchmark.",
                "action_label": "Review Spending",
                "link": "/money",
            })
        elif savings_rate >= 20:
            next_steps.append({
                "id": "step_compound",
                "title": "Put Your Savings to Work",
                "description": f"You are saving {savings_rate}% of your income! Explore how compound interest and index funds multiply wealth over time.",
                "action_label": "Explore Compounding",
                "link": "/learn?tab=simulators",
            })

        user_goals_count = SavingsGoal.objects.filter(user=user).count()
        if user_goals_count == 0:
            next_steps.append({
                "id": "step_emergency",
                "title": "Establish an Emergency Fund Target",
                "description": "You don't have an emergency buffer goal yet. Learn why 3 to 6 months of living expenses protects your peace of mind.",
                "action_label": "Set Emergency Goal",
                "link": "/budget-goals",
            })

        if len(next_steps) == 0:
            next_steps.append({
                "id": "step_learn",
                "title": "Strengthen Your Financial Knowledge",
                "description": "Explore the structured modules in Learn Finance to master banking, credit scores, and smart investing.",
                "action_label": "Start Lesson",
                "link": "/learn",
            })

        # Learning progress snapshot
        progress_qs = UserLessonProgress.objects.filter(user=user)
        completed_count = progress_qs.filter(is_completed=True).count()
        habit_streak = UserHabit.objects.filter(user=user).aggregate(m=Avg("streak_count"))["m"] or 0

        # Latest AI insights
        latest_insights = AIInsight.objects.filter(user=user).order_by("-created_at")[:4]
        if not latest_insights.exists():
            default_insights = generate_insights(user)
            insights_list = default_insights
        else:
            insights_list = [i.text for i in latest_insights]

        return Response({
            "total_balance": float(savings),
            "total_income": float(total_income),
            "monthly_income_total": float(monthly_income_total),
            "extra_income_total": float(extra_income_total),
            "user_monthly_salary": float(getattr(user, "monthly_income", 0.0)),
            "extra_income_recent": extra_income_recent,
            "total_expense": float(total_expense),
            "savings": float(savings),
            "savings_rate": savings_rate,
            "current_savings_target": current_savings_target,
            "default_savings_target": default_savings_target,
            # Educational explanations for metrics
            "metric_explanations": {
                "savings_rate": "Your savings rate tells you what percentage of your income you are keeping rather than spending. Aiming for 20% or higher is a healthy baseline.",
                "balance": "Current net cash reserve remaining after all recorded outlays.",
                "needs_wants": "The 50/30/20 guideline recommends keeping essential needs under 50% and discretionary wants under 30% of income.",
            },
            # Spending Habits Awareness
            "spending_habits": {
                "essential_spending": float(needs_sum),
                "discretionary_spending": float(wants_sum),
                "savings_investments": float(savings_invest_sum),
                "needs_percentage": needs_pct,
                "wants_percentage": wants_pct,
                "savings_percentage": savings_invest_pct,
                "top_category": top_category,
                "month_comparison": {
                    "current_month_expense": float(current_month_expense),
                    "prev_month_expense": float(prev_month_expense),
                    "diff_amount": diff_amt,
                    "diff_percentage": diff_pct,
                    "summary_note": month_comparison_note,
                },
            },
            # Financial Tip of the Day
            "tip_of_the_day": tip_of_the_day,
            # Your Next Financial Step
            "next_steps": next_steps[:2],
            # Learning snapshot
            "learning_summary": {
                "completed_lessons": completed_count,
                "total_lessons": 18,
                "completion_pct": round((completed_count / 18) * 100, 1),
                "habit_streak_avg": round(float(habit_streak), 0),
            },
            "expense_by_category": expense_by_category,
            "recent_transactions": recent_txs,
            "insights": insights_list,
            "overspending": overspending_data,
        })


class ExportTransactionsCSVView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        response = HttpResponse(content_type="text/csv")
        response["Content-Disposition"] = 'attachment; filename="transactions.csv"'
        writer = csv.writer(response)
        writer.writerow(["Date", "Type", "Category", "Amount (INR)", "Payment Method", "Description"])

        txs = Transaction.objects.filter(user=request.user).select_related("category").order_by("-date")
        for t in txs:
            writer.writerow([
                t.date,
                "Income" if t.type == "IN" else "Expense",
                t.category.name if t.category else "Uncategorized",
                t.amount,
                t.get_payment_method_display(),
                t.description,
            ])
        return response
