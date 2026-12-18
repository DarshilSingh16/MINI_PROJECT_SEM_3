"""Utility functions for AI financial assistant and OpenAI integration.

Supports both OpenAI API (v1.x and legacy) and an intelligent analytical fallback
engine so that the application remains fully functional even without an active API key.
"""

import os
import json
import logging
from typing import List, Dict, Any
from datetime import date, timedelta
from decimal import Decimal

from django.db.models import Sum, Count, Avg
from ..models import Transaction, Category

logger = logging.getLogger(__name__)

def _get_openai_client():
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        return None
    try:
        import openai
        if hasattr(openai, "OpenAI"):
            return openai.OpenAI(api_key=api_key)
        openai.api_key = api_key
        return openai
    except Exception as e:
        logger.warning(f"Failed to initialize OpenAI client: {e}")
        return None

def _fetch_user_summary(user, days: int = 90) -> Dict[str, Any]:
    start_date = date.today() - timedelta(days=days)
    transactions = (
        Transaction.objects.filter(user=user, date__gte=start_date)
        .select_related("category")
        .order_by("-date")
    )

    income_total = transactions.filter(type="IN").aggregate(total=Sum("amount"))["total"] or Decimal("0.00")
    expense_total = transactions.filter(type="EX").aggregate(total=Sum("amount"))["total"] or Decimal("0.00")

    category_breakdown = (
        transactions.filter(type="EX")
        .values("category__name")
        .annotate(total=Sum("amount"), count=Count("id"))
        .order_by("-total")
    )

    categories = [
        {
            "name": item["category__name"] or "Uncategorized",
            "total": float(item["total"]),
            "count": item["count"],
        }
        for item in category_breakdown
    ]

    recent_txs = [
        {
            "date": str(t.date),
            "type": t.type,
            "amount": float(t.amount),
            "category": t.category.name if t.category else "Uncategorized",
            "description": t.description,
            "payment_method": t.payment_method,
        }
        for t in transactions[:30]
    ]

    return {
        "income_total": float(income_total),
        "expense_total": float(expense_total),
        "savings": float(income_total - expense_total),
        "categories": categories,
        "recent_transactions": recent_txs,
    }

def generate_insights(user) -> List[str]:
    """Generate up to 5 personalized, realistic financial insights."""
    summary = _fetch_user_summary(user, days=60)
    client = _get_openai_client()

    if client:
        try:
            prompt = (
                "You are an AI financial assistant. Analyze the user financial summary below and provide 3-5 concise, "
                "actionable, realistic financial observations and saving tips in Indian Rupees (₹). "
                "Each insight must be a single clear sentence. Return only bullet points.\n\n"
                f"Data: {json.dumps(summary, indent=2)}"
            )

            if hasattr(client, "chat"):
                resp = client.chat.completions.create(
                    model="gpt-4o-mini",
                    messages=[{"role": "user", "content": prompt}],
                    max_tokens=350,
                    temperature=0.7,
                )
                text = resp.choices[0].message.content.strip()
            else:
                resp = client.ChatCompletion.create(
                    model="gpt-4o-mini",
                    messages=[{"role": "user", "content": prompt}],
                    max_tokens=350,
                    temperature=0.7,
                )
                text = resp.choices[0].message.content.strip()

            lines = [line.lstrip("-•* 0123456789.").strip() for line in text.split("\n") if line.strip()]
            if lines:
                return lines[:5]
        except Exception as e:
            logger.warning(f"OpenAI call failed, falling back to rule-based engine: {e}")

    # Fallback rule-based smart insights based on real user data
    insights = []
    income = summary["income_total"]
    expense = summary["expense_total"]
    cats = summary["categories"]

    if income > 0:
        savings_rate = max(0, ((income - expense) / income) * 100)
        insights.append(f"Your current savings rate is {savings_rate:.1f}% based on total income of ₹{income:,.0f}.")
    elif expense > 0:
        insights.append(f"Total expenditure across recent transactions is ₹{expense:,.0f}.")

    if cats:
        top_cat = cats[0]
        if expense > 0:
            pct = (top_cat["total"] / expense) * 100
            insights.append(f"Your highest spending category is {top_cat['name']} at ₹{top_cat['total']:,.0f} ({pct:.1f}% of expenses).")
            if pct > 35:
                est_saving = top_cat["total"] * 0.15
                insights.append(f"You could potentially save ~₹{est_saving:,.0f} by trimming discretionary spending in {top_cat['name']}.")

    if len(cats) > 1:
        second_cat = cats[1]
        insights.append(f"Second largest expense is {second_cat['name']} totaling ₹{second_cat['total']:,.0f}.")

    if not insights:
        insights = [
            "Start logging your daily transactions to unlock personalized spending trends.",
            "Set a monthly budget to monitor savings and prevent overspending.",
            "Aim to save at least 20% of your income following the 50/30/20 rule.",
        ]

    return insights

def generate_budget(user, target_savings: float = 0.0) -> Dict[str, float]:
    """Generate a suggested monthly budget per category."""
    summary = _fetch_user_summary(user, days=90)
    client = _get_openai_client()

    if client:
        try:
            prompt = (
                "You are an AI budget maker. Based on the user's spending history and target monthly savings, "
                "suggest a realistic monthly budget per category in INR (₹). "
                "Return strictly valid JSON where keys are category names and values are numerical budget limits.\n\n"
                f"Summary: {json.dumps(summary, indent=2)}\n"
                f"Target Monthly Savings: {target_savings}"
            )
            if hasattr(client, "chat"):
                resp = client.chat.completions.create(
                    model="gpt-4o-mini",
                    messages=[{"role": "user", "content": prompt}],
                    max_tokens=400,
                    temperature=0.5,
                )
                raw_text = resp.choices[0].message.content.strip()
            else:
                resp = client.ChatCompletion.create(
                    model="gpt-4o-mini",
                    messages=[{"role": "user", "content": prompt}],
                    max_tokens=400,
                    temperature=0.5,
                )
                raw_text = resp.choices[0].message.content.strip()

            if "```" in raw_text:
                raw_text = raw_text.split("```")[1]
                if raw_text.startswith("json"):
                    raw_text = raw_text[4:]
            data = json.loads(raw_text.strip())
            return {k: round(float(v), 2) for k, v in data.items()}
        except Exception as e:
            logger.warning(f"OpenAI budget generation failed, using rule-based allocation: {e}")

    # Fallback allocation
    default_cats = ["Food", "Shopping", "Transportation", "Entertainment", "Education", "Bills", "Healthcare", "Rent", "Others"]
    cats_in_db = [c["name"] for c in summary["categories"]] or default_cats

    income = summary["income_total"]
    available_budget = max(income - target_savings, summary["expense_total"], 20000.0)

    # Standard percentage distribution
    proportions = {
        "Rent": 0.28,
        "Food": 0.20,
        "Bills": 0.12,
        "Transportation": 0.10,
        "Shopping": 0.08,
        "Healthcare": 0.06,
        "Education": 0.06,
        "Entertainment": 0.05,
        "Others": 0.05,
    }

    budget = {}
    for cat in cats_in_db:
        ratio = proportions.get(cat, 1.0 / len(cats_in_db))
        budget[cat] = round(available_budget * ratio, 0)

    return budget

def ask_financial_assistant(user, question: str, mode: str = "auto") -> Dict[str, Any]:
    """Answer financial literacy and money awareness questions.

    Supports two distinct modes:
    - 'learn': Concepts tutor (Compound interest, Inflation, Emergency funds, Credit scores, Mutual funds, SIPs).
    - 'my_money': Direct analysis of the user's live transaction records, categorization, and savings rate.
    """
    summary = _fetch_user_summary(user, days=60)
    income = summary["income_total"]
    expense = summary["expense_total"]
    savings = summary["savings"]
    cats = summary["categories"]
    savings_rate = round(((income - expense) / income * 100), 1) if income > 0 else 0.0

    client = _get_openai_client()

    # Determine mode if 'auto'
    q = question.lower()
    learn_keywords = [
        "what is", "explain", "how does", "how do", "difference between", "concept",
        "compound interest", "inflation", "mutual fund", "sip", "emergency fund",
        "credit score", "cibil", "credit card", "index fund", "50/30/20", "emi",
        "debt trap", "scam", "fixed deposit", "ppf", "nps", "stock"
    ]
    is_learn_query = (mode == "learn") or (mode == "auto" and any(k in q for k in learn_keywords) and not any(m in q for m in ["my", "i spend", "am i", "my money", "my transaction"]))

    # 1. Try OpenAI if available
    if client:
        try:
            if is_learn_query:
                system_instruction = (
                    "You are the SpendWise AI Financial Literacy Coach. Your mission is to teach ordinary people "
                    "and beginners about money in simple, friendly, jargon-free language. "
                    "Always use real-life Indian Rupee (₹) scenarios (e.g. ₹25,000 monthly salary, ₹100 daily coffee, SIP in index funds). "
                    "Break complex topics into small, digestible steps. "
                    "Clarify that this is an educational explanation, not personalized financial advice. "
                    "At the end, suggest 2 follow-up topics."
                )
                user_msg = f"User Question: {question}"
            else:
                system_instruction = (
                    "You are SpendWise Financial Coach analyzing the user's actual money records. "
                    "Grounded strictly in their real financial data below. Do not fabricate transactions. "
                    "Give honest, non-judgmental financial habit guidance in Indian Rupees (₹). "
                    "Distinguish between essential needs and discretionary wants.\n\n"
                    f"User Data:\n- Total Income: ₹{income:,.0f}\n- Total Expenses: ₹{expense:,.0f}\n"
                    f"- Net Savings: ₹{savings:,.0f} (Savings Rate: {savings_rate}%)\n"
                    f"- Expense Categories: {json.dumps(cats, indent=1)}\n"
                    f"- Recent 10 Transactions: {json.dumps(summary['recent_transactions'][:10], indent=1)}"
                )
                user_msg = f"User Question: {question}"

            messages = [
                {"role": "system", "content": system_instruction},
                {"role": "user", "content": user_msg},
            ]

            if hasattr(client, "chat"):
                resp = client.chat.completions.create(
                    model="gpt-4o-mini",
                    messages=messages,
                    max_tokens=500,
                    temperature=0.6,
                )
                answer_text = resp.choices[0].message.content.strip()
            else:
                resp = client.ChatCompletion.create(
                    model="gpt-4o-mini",
                    messages=messages,
                    max_tokens=500,
                    temperature=0.6,
                )
                answer_text = resp.choices[0].message.content.strip()

            return {
                "answer": answer_text,
                "mode_detected": "learn" if is_learn_query else "my_money",
                "suggested_topics": [
                    "How compound interest beats inflation",
                    "Building a 6-month emergency buffer",
                    "The 50/30/20 budgeting rule explained"
                ] if is_learn_query else [
                    "Where is most of my money going?",
                    "Am I spending too much on discretionary wants?",
                    "How can I reach a 20% savings rate?"
                ]
            }
        except Exception as e:
            logger.warning(f"OpenAI Financial Coach call failed, falling back to expert knowledge engine: {e}")

    # 2. Rule-Based Intelligent Financial Coach Engine (Reliable, Verified, Indian-Centric)
    if is_learn_query:
        if "compound" in q or "interest" in q:
            ans = (
                "### What is Compound Interest?\n\n"
                "Compound interest is often called the **'interest on interest'** effect. Instead of earning returns only on your starting money, you also earn returns on all previous gains accumulated over time.\n\n"
                "**Practical Indian Example:**\n"
                "- If you invest **₹5,000 every month** via a SIP in an equity index fund assuming a conservative 12% annual return:\n"
                "  - After **5 years**: You invest ₹3,00,000 &rarr; Value is approx **₹4,12,000** (Gain: ₹1,12,000)\n"
                "  - After **15 years**: You invest ₹9,00,000 &rarr; Value is approx **₹25,22,000** (Gain: ₹16,22,000)\n"
                "  - After **25 years**: You invest ₹15,00,000 &rarr; Value reaches approx **₹94,88,000**!\n\n"
                "Notice how in the final 10 years, your money makes far more than your actual monthly contributions. That is the magic of compounding.\n\n"
                "> [!NOTE]\n"
                "> **Key Takeaway:** Time in the market matters more than timing the market. Starting at age 22 vs age 32 can triple your eventual corpus."
            )
            topics = ["Inflation & Purchasing Power", "Mutual Funds vs Stocks", "Emergency Fund First"]
        elif "inflation" in q or "purchasing power" in q:
            ans = (
                "### Understanding Inflation & Purchasing Power\n\n"
                "**Inflation** is the steady rise in the prices of everyday goods and services over time. It effectively reduces what each Rupee can buy.\n\n"
                "**Practical Indian Example:**\n"
                "- If a cinema ticket or a plate of dosas costs **₹200 today**, at a standard annual inflation rate of **6%**, that exact same purchase will cost:\n"
                "  - **₹268** in 5 years\n"
                "  - **₹358** in 10 years\n"
                "  - **₹641** in 20 years\n\n"
                "If you keep your money in a savings bank account earning **3% interest**, while inflation is **6%**, you are effectively losing **3% of purchasing power** every single year.\n\n"
                "> [!IMPORTANT]\n"
                "> Keeping idle cash loses value. Your savings must be invested in vehicles (PPF, debt funds, index mutual funds) that outpace inflation."
            )
            topics = ["Compound Interest Simulator", "Saving vs Investing", "Index Funds"]
        elif "credit card" in q or "credit score" in q or "cibil" in q:
            ans = (
                "### How Credit Cards & Credit Scores Work in India\n\n"
                "A credit card is a short-term, interest-free loan (typically 40–50 days). If paid in full on time, it costs nothing and builds your **CIBIL credit score** (ranging 300 to 900).\n\n"
                "**The Minimum Due Trap:**\n"
                "- Credit card companies invite you to pay just 5% as 'Minimum Amount Due'.\n"
                "- **The catch:** Unpaid balances incur finance charges of **36% to 44% APR**, compounded monthly from the date of each purchase! A ₹20,000 unpaid laptop purchase can take years and ₹15,000+ in pure interest to clear if paying only minimums.\n\n"
                "**Responsible Rules:**\n"
                "1. Always enable auto-debit for the **Total Statement Due**, not the minimum.\n"
                "2. Keep credit utilization below **30%** of your total limit."
            )
            topics = ["Good Debt vs Bad Debt", "EMI Calculator", "Building an Emergency Fund"]
        elif "mutual fund" in q or "sip" in q or "stock" in q:
            ans = (
                "### Mutual Funds vs Stocks vs SIP Explained\n\n"
                "- **Individual Stock:** You buy a fractional share of one company (e.g. Infosys or Tata Motors). High potential reward, but high risk if that single company underperforms.\n"
                "- **Mutual Fund:** A pool of money collected from many investors managed by a professional fund manager. A single ₹500 unit holds a basket of 50–100 companies, giving instant diversification.\n"
                "- **SIP (Systematic Investment Plan):** Not a product, but a disciplined **habit** of investing a fixed sum (e.g. ₹1,000 every 1st of the month). It averages out market highs and lows ('Rupee Cost Averaging').\n\n"
                "> [!TIP]\n"
                "> For beginners, **Nifty 50 Index Funds** offer low expense ratios (under 0.2%) and track the top 50 companies in India without stock-picking guesswork."
            )
            topics = ["What is Compound Interest?", "Risk and Diversification", "Emergency Fund First"]
        elif "emergency" in q or "safety" in q:
            ans = (
                "### What is an Emergency Fund & How to Build One\n\n"
                "An **Emergency Fund** is a liquid financial shield reserved exclusively for unplanned, non-negotiable emergencies (medical crises, job loss, emergency home/vehicle repair).\n\n"
                "**How Much Do You Need?**\n"
                "- **Target:** 3 to 6 months of mandatory **Needs** (Rent, groceries, utility bills, insurance, loan EMIs).\n"
                "- **Example:** If your essential monthly living cost is ₹18,000, your 3-month target is **₹54,000** and 6-month target is **₹1,08,000**.\n\n"
                "**Where to Park It:**\n"
                "- 50% in a high-yield savings bank account with instant UPI access.\n"
                "- 50% in an auto-sweep Fixed Deposit or overnight/liquid debt fund for zero market volatility."
            )
            topics = ["The 50/30/20 Rule", "Budget & Goals Planner", "Needs vs Wants"]
        elif "50/30/20" in q or "budget" in q or "rule" in q:
            ans = (
                "### The 50/30/20 Budgeting Rule\n\n"
                "A foundational framework to balance your income between living today and securing tomorrow:\n\n"
                "- **50% Needs (Non-negotiables):** Rent, groceries, electricity, water, transit, health insurance, minimum loan repayments.\n"
                "- **30% Wants (Lifestyle & Joy):** Dining out, weekend trips, OTT subscriptions, shopping, gadgets.\n"
                "- **20% Savings & Debt Acceleration:** Emergency fund, SIPs, PPF, paying off high-interest debt.\n\n"
                "**Real Example on a ₹40,000 Salary:**\n"
                "- Needs: Up to **₹20,000**\n"
                "- Wants: Up to **₹12,000**\n"
                "- Savings: At least **₹8,000**\n\n"
                "*Note: If you live in a high-rent metro like Bengaluru or Mumbai, feel free to adapt to 60/20/20 until income expands!*"
            )
            topics = ["Interactive 50/30/20 Simulator", "Needs vs Wants in My Money", "Emergency Fund Calculator"]
        else:
            ans = (
                f"### Financial Literacy Coach: {question}\n\n"
                "To build sustainable financial health, follow these four foundational pillars:\n"
                "1. **Cash Flow Awareness:** Know where every rupee flows using the Needs vs. Wants classification.\n"
                "2. **Safety First:** Build a 3–6 month emergency fund before chasing high investment returns.\n"
                "3. **Beat Inflation:** Make money work for you through diversified index funds or PPF.\n"
                "4. **Avoid High-Interest Traps:** Never carry a balance on credit cards or high-interest personal loans.\n\n"
                "Feel free to ask me to explain any specific concept like *compound interest*, *emergency funds*, *credit scores*, or *SIPs*!"
            )
            topics = ["What is Compound Interest?", "How does an Emergency Fund work?", "The 50/30/20 Budgeting Rule"]

        return {
            "answer": ans,
            "mode_detected": "learn",
            "suggested_topics": topics,
        }

    # "Understand My Money" Mode
    if "where" in q or "most" in q or "going" in q or "spending" in q:
        if cats:
            top = cats[0]
            pct = (top["total"] / max(expense, 1)) * 100
            second = f" followed closely by **{cats[1]['name']}** (₹{cats[1]['total']:,.0f})" if len(cats) > 1 else ""
            ans = (
                f"Based on your recorded ledger, your largest spending category is **{top['name']}** totaling **₹{top['total']:,.0f}**, "
                f"accounting for **{pct:.1f}%** of all your expenses{second}.\n\n"
                f"**Financial Coach Tip:** In personal finance, if any single category (other than rent) consumes over 25% of your total budget, "
                f"it represents your biggest opportunity for rapid savings. Even a 10% trim here would save you **₹{top['total'] * 0.10:,.0f}** this month!"
            )
        else:
            ans = "You haven't recorded any expenses yet! Go to **My Money** and log a few transactions so I can show your spending breakdown."
        topics = ["Am I spending too much on discretionary wants?", "How can I improve my savings rate?", "Show my top categories"]

    elif "want" in q or "discretionary" in q or "non-essential" in q:
        wants_txs = [t for t in summary["recent_transactions"] if t.get("category") in ["Shopping", "Entertainment", "Dining", "Others"]]
        wants_sum = sum(t["amount"] for t in wants_txs)
        pct_wants = (wants_sum / max(expense, 1)) * 100
        ans = (
            f"Looking at your transactions, approximately **₹{wants_sum:,.0f} ({pct_wants:.1f}% of expenses)** went into discretionary categories "
            f"like Shopping, Dining, or Entertainment.\n\n"
            f"- **Target Guideline:** The 50/30/20 framework recommends capping discretionary 'Wants' at **30%** of your income.\n"
            f"- **Actionable Strategy:** Apply the **24-Hour Rule**. When you feel like buying a non-essential item over ₹1,000, wait 24 hours. "
            f"Over 60% of impulse purchases fade after sleeping on them!"
        )
        topics = ["The 50/30/20 Rule", "How to build an Emergency Fund", "Review my savings rate"]

    elif "save" in q or "savings rate" in q or "improve" in q:
        if income > 0:
            ans = (
                f"Your current savings rate is **{savings_rate:.1f}%** (Income: ₹{income:,.0f}, Expenses: ₹{expense:,.0f}, Saved: ₹{savings:,.0f}).\n\n"
                f"- **Benchmarking:** A healthy benchmark for young earners is **20% to 30%**.\n"
                f"- **Strategy to boost it:** Practice **'Pay Yourself First'**. On salary day, automatically transfer ₹{income * 0.15:,.0f} (15-20%) "
                f"directly into a dedicated savings or recurring deposit before you start spending on discretionary items."
            )
        else:
            ans = (
                f"You currently have recorded expenses of ₹{expense:,.0f} but no income entry recorded yet. "
                f"Add your monthly salary or stipend in **My Money** to see your accurate savings rate!"
            )
        topics = ["What is the 50/30/20 rule?", "Compound Interest Simulator", "Where is most of my money going?"]

    elif "habit" in q or "prioritize" in q:
        ans = (
            "Here is your recommended financial priority order for this month:\n\n"
            "1. **Build a ₹15,000 starter emergency buffer** before considering aggressive investments.\n"
            "2. **Record transactions every 2 days** so you never get surprised at month-end.\n"
            "3. **Clear any high-interest debt** (credit card balances, instant loans) immediately.\n"
            "4. **Start a disciplined ₹1,000 or ₹2,000 monthly SIP** into an index fund to leverage compound growth early."
        )
        topics = ["What is Compound Interest?", "How does an Emergency Fund work?", "My recent spending"]

    else:
        ans = (
            f"**Your Personal Cash Flow Snapshot:**\n\n"
            f"- Total Inflow: **₹{income:,.0f}**\n"
            f"- Total Outflow: **₹{expense:,.0f}**\n"
            f"- Net Retained: **₹{savings:,.0f}**\n"
            f"- Savings Rate: **{savings_rate:.1f}%**\n\n"
            f"You can ask me to analyze specific categories, check if you're overspending on wants, or explain financial literacy principles like inflation, compound interest, or emergency funds!"
        )
        topics = ["Where is most of my money going?", "Explain compound interest like I'm a beginner", "The 50/30/20 rule"]

    return {
        "answer": ans,
        "mode_detected": "my_money",
        "suggested_topics": topics,
    }

