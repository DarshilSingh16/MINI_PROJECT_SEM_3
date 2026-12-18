export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lesson {
  id: string; // e.g. "mod1-les1"
  moduleId: number;
  title: string;
  durationMin: number;
  intro: string;
  explanation: string[];
  indianExample: string;
  takeaways: string[];
  exercise?: {
    prompt: string;
    sampleSolution: string;
  };
  relatedTopics: string[];
  quiz: QuizQuestion[];
}

export interface Module {
  id: number;
  title: string;
  description: string;
  badge: string;
  lessons: Lesson[];
}

export const CURRICULUM_MODULES: Module[] = [
  {
    id: 1,
    title: "Personal Finance Fundamentals",
    description: "Master the building blocks of money, cash flow, assets vs liabilities, and financial discipline.",
    badge: "Module 1",
    lessons: [
      {
        id: "mod1-les1",
        moduleId: 1,
        title: "Understanding Income, Expenses & Cash Flow",
        durationMin: 7,
        intro: "Before you can build wealth, you need to know how money moves into and out of your life.",
        explanation: [
          "Money management is governed by a simple equation: Cash Flow = Total Income minus Total Expenses.",
          "Positive cash flow means you retain money each month to save and invest. Negative cash flow means you are living beyond your means and accumulating debt.",
          "Income is not just your primary salary—it also includes stipends, freelancing gigs, interest, and bonuses.",
          "Tracking where your money flows every single week is the single most predictive habit of long-term financial security.",
        ],
        indianExample: "Rohan earns a monthly salary of ₹35,000 at his first job in Pune. His rent, food, and bills total ₹22,000, and weekend outings total ₹8,000. His net monthly cash flow is +₹5,000. By tracking his expenses, Rohan ensures that this ₹5,000 is transferred immediately into a recurring deposit rather than disappearing into untracked UPI snacks.",
        takeaways: [
          "Cash flow is the foundational pulse of personal finance.",
          "High income does not guarantee wealth; high savings retention does.",
          "Record every transaction as it happens to avoid month-end surprises.",
        ],
        exercise: {
          prompt: "List all your income sources this month and calculate your net cash flow by subtracting your estimated expenses.",
          sampleSolution: "Income: ₹30,000 (Salary). Expenses: Rent (₹12,000) + Food (₹6,000) + Transit (₹2,500) + Bills (₹1,500) + Misc (₹3,000) = ₹25,000. Net Cash Flow: +₹5,000.",
        },
        relatedTopics: ["Needs vs Wants", "The 50/30/20 Rule", "Cash Flow Tracking"],
        quiz: [
          {
            question: "What defines positive cash flow?",
            options: [
              "Having a high gross monthly salary",
              "Total income exceeding total expenses over a given period",
              "Having a credit card with a high limit",
              "Owning real estate or gold",
            ],
            correctIndex: 1,
            explanation: "Positive cash flow simply means your inflow is higher than your outflow, leaving you with surplus capital.",
          },
          {
            question: "Why is tracking small daily expenses (like ₹50 chai or snacks) important?",
            options: [
              "It isn't important because small amounts don't matter",
              "Small unrecorded spends compound over a month and create unexplained cash leaks",
              "The bank requires you to report daily chai purchases",
              "It increases your credit score directly",
            ],
            correctIndex: 1,
            explanation: "Frequent small purchases (₹50-₹150) add up to ₹3,000-₹5,000 monthly, which is often the difference between zero savings and a healthy emergency fund.",
          },
        ],
      },
      {
        id: "mod1-les2",
        moduleId: 1,
        title: "Needs vs. Wants: The Core Distinction",
        durationMin: 6,
        intro: "Learn how to categorize your expenses so you can enjoy today without sacrificing tomorrow.",
        explanation: [
          "A 'Need' is an essential expense required for survival, health, and maintaining your ability to earn an income (e.g. basic shelter, groceries, medicine, transit).",
          "A 'Want' is a discretionary expense that enhances your lifestyle but is not strictly necessary (e.g. food delivery apps, designer clothes, gaming subscriptions, restaurant dining).",
          "Financial discipline does not mean eliminating all Wants—it means making conscious, deliberate choices rather than spending on impulse.",
        ],
        indianExample: "Buying groceries and cooking at home costs Priya ₹3,500 a month (Need). Ordering biryani and gourmet coffee via Swiggy 4 times a week adds ₹4,800 a month (Want). By understanding the distinction, Priya cut her food delivery in half, saving ₹2,400 monthly without feeling deprived.",
        takeaways: [
          "Needs keep you alive; Wants make life fun, but must be kept in check.",
          "Use the 24-hour pause rule before purchasing any non-essential item over ₹1,000.",
          "Classify expenses in SpendWise to see your actual Needs vs Wants ratio.",
        ],
        exercise: {
          prompt: "Audit your last 5 UPI transactions. Label each as either a 'Need' or a 'Want'.",
          sampleSolution: "1. Metro recharge: Need. 2. Zomato dinner: Want. 3. Pharmacy medicines: Need. 4. Myntra t-shirt: Want. 5. Electricity bill: Need.",
        },
        relatedTopics: ["The 50/30/20 Rule", "Impulse Purchases", "Lifestyle Inflation"],
        quiz: [
          {
            question: "Which of the following is strictly a 'Need'?",
            options: [
              "A premium gym membership with sauna",
              "Monthly basic groceries and cooking oil",
              "The latest smartphone on 12-month EMI",
              "Subscription to 4 OTT platforms",
            ],
            correctIndex: 1,
            explanation: "Basic groceries are essential for survival. High-end gyms and gadget upgrades are lifestyle wants.",
          },
        ],
      },
      {
        id: "mod1-les3",
        moduleId: 1,
        title: "Assets vs. Liabilities: What Actually Puts Money in Your Pocket",
        durationMin: 8,
        intro: "Rich Dad author Robert Kiyosaki simplified wealth into one sentence: Assets put money in your pocket; liabilities take money out.",
        explanation: [
          "An Asset is anything that generates cash flow, appreciates in real value over time, or yields income (e.g. mutual funds, index funds, dividend-paying stocks, rental real estate, fixed deposits).",
          "A Liability is anything that takes money out of your pocket or depreciates rapidly while incurring ongoing maintenance costs or interest (e.g. car loans, credit card balances, personal gadgets on EMI).",
          "Many people confuse liabilities for assets. A brand new car bought on a 5-year loan loses 20% of its value the day it leaves the showroom and incurs fuel, insurance, and interest costs.",
        ],
        indianExample: "Anand took a ₹60,000 personal loan to buy the latest flagship phone (Liability: depreciates to ₹25,000 in two years and costs ₹12,000 in interest). Meanwhile, Neha invested ₹5,000/month into a Nifty 50 Index Fund (Asset: projected to grow and earn compounding returns).",
        takeaways: [
          "Focus on acquiring cash-generating and appreciating assets early.",
          "Minimize depreciating items financed through high-interest EMIs.",
          "Your human capital (your career skills and earning capacity) is your most valuable asset in your twenties.",
        ],
        relatedTopics: ["Saving vs Investing", "Good Debt vs Bad Debt", "Compound Interest"],
        quiz: [
          {
            question: "Which of the following is a financial Asset?",
            options: [
              "A car purchased on loan for daily commute",
              "A high-end smartwatch",
              "A diversified Mutual Fund SIP",
              "A designer handbag",
            ],
            correctIndex: 2,
            explanation: "A mutual fund SIP represents ownership in businesses that grow and compound in value over time.",
          },
        ],
      },
    ],
  },
  {
    id: 2,
    title: "Budgeting & Money Management",
    description: "Learn proven budgeting frameworks, zero-based allocations, and how to stop lifestyle inflation.",
    badge: "Module 2",
    lessons: [
      {
        id: "mod2-les1",
        moduleId: 2,
        title: "The 50/30/20 Budgeting Rule Explained",
        durationMin: 8,
        intro: "The most popular, beginner-friendly money management framework in the world.",
        explanation: [
          "Popularized by Harvard bankruptcy expert Elizabeth Warren, the 50/30/20 framework provides clear percentage guidelines for your post-tax take-home pay:",
          "50% for Needs: Mandatory costs you cannot avoid (rent/hostel, groceries, utilities, transit, minimum loan EMIs).",
          "30% for Wants: Discretionary lifestyle spending (dining out, entertainment, shopping, travel).",
          "20% for Savings & Debt Acceleration: Emergency fund buildup, index fund SIPs, PPF, or paying off high-interest loans.",
          "Adapting for India: In expensive metro cities like Mumbai, Bengaluru, or Delhi NCR, high rent may push Needs to 60%. If so, adapt to 60/20/20 until your income rises.",
        ],
        indianExample: "Vikas takes home ₹40,000 per month as a software engineer. Under the 50/30/20 rule: Needs = ₹20,000 (₹12,000 flat rent + ₹5,000 groceries + ₹3,000 bills & metro). Wants = ₹12,000 (weekends, shopping, movies). Savings = ₹8,000 (₹4,000 emergency fund + ₹4,000 index fund SIP).",
        takeaways: [
          "50/30/20 gives you permission to spend 30% on guilt-free enjoyment.",
          "Always automate your 20% savings first on salary credit day.",
          "Adjust the ratios based on your metro living costs, but never reduce savings below 15-20%.",
        ],
        exercise: {
          prompt: "Calculate your ideal 50/30/20 allocation based on your monthly income or stipend.",
          sampleSolution: "Income: ₹25,000. Needs (50%): ₹12,500. Wants (30%): ₹7,500. Savings (20%): ₹5,000.",
        },
        relatedTopics: ["50/30/20 Simulator", "Needs vs Wants", "Budget Limits"],
        quiz: [
          {
            question: "Under the 50/30/20 rule, how should a monthly income of ₹50,000 be distributed?",
            options: [
              "₹30,000 Needs, ₹15,000 Wants, ₹5,000 Savings",
              "₹25,000 Needs, ₹15,000 Wants, ₹10,000 Savings",
              "₹20,000 Needs, ₹20,000 Wants, ₹10,000 Savings",
              "₹15,000 Needs, ₹25,000 Wants, ₹10,000 Savings",
            ],
            correctIndex: 1,
            explanation: "50% of ₹50,000 is ₹25,000 (Needs), 30% is ₹15,000 (Wants), and 20% is ₹10,000 (Savings).",
          },
        ],
      },
      {
        id: "mod2-les2",
        moduleId: 2,
        title: "Zero-Based Budgeting & Managing Irregular Income",
        durationMin: 7,
        intro: "Give every single rupee a job before the month starts so nothing gets wasted.",
        explanation: [
          "Zero-Based Budgeting means: Income minus Outflows (Expenses + Savings + Investments) = Exactly Zero.",
          "It does not mean having zero money in your bank. It means every rupee has an assigned purpose: either spent intentionally or saved intentionally.",
          "For Freelancers & Gig Workers with irregular income: Base your monthly budget on your lowest earning month over the past year. In windfall months, direct all surplus into a 'buffer account' that supplements lower months.",
        ],
        indianExample: "Deepak freelances as a UI designer. Some months he makes ₹60,000, other months ₹25,000. He fixes his baseline monthly budget at ₹25,000. When he makes ₹60,000, he transfers the extra ₹35,000 into a buffer savings account, giving him complete peace of mind during lean months.",
        takeaways: [
          "Zero-based budgeting stops unconscious, accidental spending.",
          "Live on your baseline income and treat windfalls as long-term savings boosters.",
          "Never spend future expected income before it clears in your account.",
        ],
        relatedTopics: ["The 50/30/20 Rule", "Cash Flow", "Emergency Fund"],
        quiz: [
          {
            question: "What is the primary rule for managing irregular freelance income?",
            options: [
              "Spend freely in good months and borrow in lean months",
              "Base your baseline monthly budget on your lowest earning month and buffer the surplus",
              "Avoid saving until income stabilizes completely",
              "Take personal loans to maintain high living standards",
            ],
            correctIndex: 1,
            explanation: "Living on your lowest baseline income and buffering surpluses protects you from volatile cash flow cycles.",
          },
        ],
      },
      {
        id: "mod2-les3",
        moduleId: 2,
        title: "Avoiding Lifestyle Inflation (Lifestyle Creep)",
        durationMin: 6,
        intro: "Why getting a pay hike often leaves people just as broke as before—and how to prevent it.",
        explanation: [
          "Lifestyle Inflation is the tendency to increase spending as income rises. What used to be considered luxuries gradually become seen as mandatory necessities.",
          "When salary rises from ₹30,000 to ₹50,000, people often upgrade to a costlier apartment, eat at fancier restaurants, and buy costlier gadgets. As a result, their savings rate remains zero.",
          "The Golden Rule of Pay Hikes: Whenever you get a salary increase or bonus, commit at least 50% of the new increase directly to your savings and investments before upgrading your lifestyle.",
        ],
        indianExample: "Kavita received an increment from ₹40,000 to ₹50,000 (₹10,000 extra/month). Instead of upgrading to an expensive car EMI, she increased her mutual fund SIP by ₹6,000 and used the remaining ₹4,000 to enjoy dining out and hobbies. Her lifestyle improved, but her wealth engine grew faster.",
        takeaways: [
          "True wealth is what you don't see: unspent money and growing investments.",
          "Save at least 50% of every salary raise before upgrading lifestyle expenses.",
          "Beware of long-term recurring commitments (rent, car EMIs) that are hard to reverse.",
        ],
        relatedTopics: ["Needs vs Wants", "Savings Rate", "Compound Interest"],
        quiz: [
          {
            question: "What is the recommended strategy when you receive a ₹10,000 salary hike?",
            options: [
              "Immediately take a new loan using the extra salary",
              "Direct at least 50% of the hike into investments before lifestyle upgrades",
              "Spend the entire hike on celebrations for the first year",
              "Upgrade your flat to absorb the new income",
            ],
            correctIndex: 1,
            explanation: "Diverting at least half of every increment directly into investments rapidly boosts your savings rate while still leaving room for reasonable lifestyle improvements.",
          },
        ],
      },
    ],
  },
  {
    id: 3,
    title: "Saving & Financial Planning",
    description: "Build an emergency fund, harness the math of compound interest, and plan large milestones.",
    badge: "Module 3",
    lessons: [
      {
        id: "mod3-les1",
        moduleId: 3,
        title: "Why Savings Matter: The Peace of Mind Dividend",
        durationMin: 6,
        intro: "Savings isn't about being stingy; it's about buying freedom, options, and peace of mind.",
        explanation: [
          "Money in the bank gives you independence: the ability to leave a toxic workplace, handle unexpected family crises, or take calculated career risks.",
          "Most people don't save because they believe 'small amounts don't make a difference'. But saving just ₹100 a day adds up to ₹36,500 a year—enough to handle most unexpected household emergencies.",
          "The concept of 'Pay Yourself First': Treat savings as an unavoidable non-negotiable bill payable to your future self on salary day, rather than whatever happens to be left over at month-end.",
        ],
        indianExample: "Rajesh used to save whatever was left on the 30th of the month, which was almost always ₹0. He switched to automated 'Pay Yourself First'—scheduling a ₹3,000 transfer to a separate bank account on the 2nd of every month. Within a year, he had ₹36,000 saved without feeling any financial pinch in daily living.",
        takeaways: [
          "Always pay yourself first before paying landlords, restaurants, and shopping apps.",
          "Small daily amounts compound into substantial safety nets.",
          "Savings buy personal autonomy and stress-free sleep.",
        ],
        relatedTopics: ["Building an Emergency Fund", "Compound Interest", "Pay Yourself First"],
        quiz: [
          {
            question: "What does 'Pay Yourself First' mean in personal finance?",
            options: [
              "Buying yourself a luxury gift as soon as salary arrives",
              "Transferring money into savings and investments before spending on discretionary items",
              "Paying off your credit card bill before anything else",
              "Paying cash instead of digital UPI",
            ],
            correctIndex: 1,
            explanation: "'Pay yourself first' means treating your savings target as the most important priority on salary credit day.",
          },
        ],
      },
      {
        id: "mod3-les2",
        moduleId: 3,
        title: "Building an Emergency Fund: Your Financial Shield",
        durationMin: 8,
        intro: "An emergency fund is the single most crucial buffer between you and debt.",
        explanation: [
          "An Emergency Fund is a cash reserve reserved strictly for genuine emergencies: medical hospitalization, sudden job loss, urgent travel, or critical vehicle repairs.",
          "Target Size: For a young earner or student with stable family support, target 3 months of basic living expenses. For independent earners or families, target 6 months of expenses.",
          "Where to keep it: Liquidity and safety matter more than returns. Keep 50% in a high-yield savings bank account with instant UPI access, and 50% in an auto-sweep Fixed Deposit (FD) or overnight debt mutual fund.",
          "Never invest your emergency fund in stocks, crypto, or locked real estate—emergencies can strike during market crashes.",
        ],
        indianExample: "Suresh's essential monthly costs (rent, food, electricity, insurance) are ₹20,000. His 3-month target is ₹60,000. He started small with ₹2,500/month. When his bike broke down and required an urgent ₹8,000 engine overhaul, he paid from his emergency fund with zero stress, without borrowing on credit card EMI.",
        takeaways: [
          "Target 3 to 6 months of mandatory living expenses.",
          "Never invest emergency funds in volatile assets (stocks or crypto).",
          "Replenish your emergency fund immediately after any withdrawal.",
        ],
        exercise: {
          prompt: "Calculate your mandatory monthly expenses and determine your 3-month and 6-month emergency fund targets.",
          sampleSolution: "Mandatory monthly expenses: ₹18,000. 3-Month Emergency Fund = ₹54,000. 6-Month Emergency Fund = ₹1,08,000.",
        },
        relatedTopics: ["Emergency Fund Calculator", "Needs vs Wants", "Banking Basics"],
        quiz: [
          {
            question: "Where should you store your emergency fund?",
            options: [
              "In volatile equity stocks for fast growth",
              "In physical gold or locked real estate",
              "In a liquid savings account and auto-sweep fixed deposit",
              "In high-risk cryptocurrency tokens",
            ],
            correctIndex: 2,
            explanation: "Emergency funds require immediate liquidity and zero capital risk. High-yield savings accounts and FDs are ideal.",
          },
        ],
      },
      {
        id: "mod3-les3",
        moduleId: 3,
        title: "The Magic of Compound Interest: Start Early, Win Big",
        durationMin: 9,
        intro: "Albert Einstein allegedly called compound interest the eighth wonder of the world. Here is why the math works in your favor.",
        explanation: [
          "Simple interest only pays return on your principal. Compound interest pays return on your principal PLUS all accumulated past interest.",
          "The 'Snowball Effect': In early years, compound growth feels slow. But after 10 to 15 years, the annual returns earned far exceed your own monthly contributions.",
          "The Cost of Waiting: Starting at age 22 vs age 32 can result in hundreds of thousands of rupees difference because compounding needs time, not just money.",
        ],
        indianExample: "Amit starts investing ₹3,000/month at age 22 in an index fund yielding 12% annually. By age 52 (30 years), he has invested ₹10.8 Lakhs, but his corpus grows to approx ₹1.05 Crores! If Rahul starts the exact same SIP at age 32 (20 years), his corpus reaches only ₹30 Lakhs. Amit has triple the wealth simply by starting 10 years earlier.",
        takeaways: [
          "Time is your greatest ally in compounding—start today even with just ₹500.",
          "Returns in the final decade dwarf the initial contributions.",
          "Reinvest your gains rather than withdrawing them prematurely.",
        ],
        relatedTopics: ["Compound Interest Simulator", "Inflation Calculator", "Mutual Funds"],
        quiz: [
          {
            question: "What is the primary factor that makes compound interest powerful?",
            options: [
              "Investing huge sums all at once",
              "Time in the market and earning interest on past accumulated interest",
              "Timing daily stock market fluctuations",
              "Trading penny stocks",
            ],
            correctIndex: 1,
            explanation: "Compounding relies on time. The longer money stays invested, the more powerful the exponential growth snowball becomes.",
          },
        ],
      },
    ],
  },
  {
    id: 4,
    title: "Banking & Credit",
    description: "Demystify UPI payments, credit scores (CIBIL), credit card traps, and loan EMIs.",
    badge: "Module 4",
    lessons: [
      {
        id: "mod4-les1",
        moduleId: 4,
        title: "How Digital Payments (UPI) & Banking Really Work",
        durationMin: 7,
        intro: "India leads the world in digital payments. Understand the architecture behind UPI, IMPS, and your bank accounts.",
        explanation: [
          "UPI (Unified Payments Interface), built by NPCI (National Payments Corporation of India), allows instant bank-to-bank transfers 24/7 without exposing bank account numbers.",
          "Every UPI transaction is secured by your private UPI PIN (4 or 6 digits) which acts like your digital signature.",
          "Critical Safety Rule: A UPI PIN is required ONLY to SEND or deduct money from your account. You NEVER need to enter a UPI PIN to receive money.",
          "Bank accounts in India are insured up to ₹5,00,000 per depositor per bank by DICGC (an RBI subsidiary).",
        ],
        indianExample: "Amit was selling an old desk online for ₹2,500. A buyer sent a QR code stating 'Scan and enter PIN to receive ₹2,500'. Amit knew that UPI PINs are only entered to deduct money, recognized the scam, and refused to enter his PIN, saving his account balance.",
        takeaways: [
          "Entering your UPI PIN always deducts money—never enter it to receive funds.",
          "Keep high savings in a primary account and use a secondary account for daily UPI transactions.",
          "Check bank SMS and notification alerts regularly for unrecognized transactions.",
        ],
        relatedTopics: ["Financial Scams Awareness", "Banking Basics", "Emergency Fund"],
        quiz: [
          {
            question: "When is entering your UPI PIN required?",
            options: [
              "When receiving a cash prize or refund from an online seller",
              "Only when sending money or authorizing a debit from your bank account",
              "Every time you check your WhatsApp messages",
              "To receive money through a QR code",
            ],
            correctIndex: 1,
            explanation: "You only enter a UPI PIN to authorize deductions from your own account. Receiving funds requires no PIN.",
          },
        ],
      },
      {
        id: "mod4-les2",
        moduleId: 4,
        title: "Understanding Your Credit Score (CIBIL)",
        durationMin: 7,
        intro: "Your credit score is your financial reputation score. Here is how to keep it above 750.",
        explanation: [
          "In India, credit bureaus like CIBIL, Experian, and CRIF score your creditworthiness on a scale of 300 to 900.",
          "A score above 750 qualifies you for prime interest rates on home loans, car loans, and credit cards. A score below 650 makes borrowing difficult and expensive.",
          "Key factors that build your score: On-time bill and EMI repayments (35%), Credit utilization ratio below 30% of your limit (30%), Length of credit history (15%), and avoiding too many simultaneous loan applications (10%).",
        ],
        indianExample: "Pooja has a credit card with a ₹1,00,000 limit. She never spends more than ₹25,000 in a month (25% utilization) and has automated 100% full statement payment. Her CIBIL score is 785, which helped her secure a home loan at an interest rate 0.5% lower than normal, saving ₹2.4 Lakhs over the loan duration.",
        takeaways: [
          "Always pay 100% of your credit card bill on time—even one missed payment drops your score.",
          "Keep your credit card utilization below 30% of your total credit limit.",
          "Check your CIBIL report once a year for errors or unauthorized inquiries.",
        ],
        relatedTopics: ["Credit Card Traps", "EMI Calculator", "Good Debt vs Bad Debt"],
        quiz: [
          {
            question: "What is considered a healthy credit score (CIBIL) in India?",
            options: [
              "300 to 500",
              "550 to 650",
              "750 to 900",
              "Exactly 1,000",
            ],
            correctIndex: 2,
            explanation: "A credit score of 750 or above is considered excellent and unlocks lower interest rates and favorable loan terms.",
          },
        ],
      },
      {
        id: "mod4-les3",
        moduleId: 4,
        title: "Credit Card Minimum Due Trap & Good vs. Bad Debt",
        durationMin: 8,
        intro: "Credit cards are powerful tools when used responsibly, but financial weapons of destruction if misunderstood.",
        explanation: [
          "How Credit Cards Work: You receive an interest-free grace period of 40 to 50 days. If you pay the full statement balance by the due date, you pay zero interest and earn rewards.",
          "The Trap of 'Minimum Due': The bank asks for just 5% of the total bill. If you pay only the minimum, the remaining 95% incurs finance charges of 3.5% per month (approx 42% per year APR!) calculated from the date of purchase.",
          "Good Debt vs. Bad Debt: Good debt is low-cost borrowing used to acquire appreciating assets or enhance earnings (e.g. education loans, conservative home loans). Bad debt is high-interest borrowing used to fund consumable lifestyle wants (credit card debt, personal loans for vacations).",
        ],
        indianExample: "Vikram bought a ₹30,000 laptop on his credit card. He paid only the 'Minimum Due' of ₹1,500 every month. Due to 42% APR interest and GST, it took him over 4 years to clear the bill, and he ended up paying over ₹52,000 in total for a ₹30,000 laptop!",
        takeaways: [
          "Never carry a credit card balance. Always pay 100% of the total amount due.",
          "Never view a credit card limit as extra income or emergency money.",
          "Clear high-interest bad debt before starting any stock market investing.",
        ],
        relatedTopics: ["EMI Calculator", "Understanding CIBIL", "Financial Scams"],
        quiz: [
          {
            question: "What happens if you only pay the 'Minimum Amount Due' on your credit card?",
            options: [
              "The remaining balance is waived by the bank as a loyalty reward",
              "The remaining balance incurs steep interest charges of 36% to 44% APR compounded monthly",
              "Your credit score immediately jumps to 900",
              "You earn double reward points on your next statement",
            ],
            correctIndex: 1,
            explanation: "Paying only the minimum due triggers exorbitant interest rates (36-44% APR) on the outstanding balance.",
          },
        ],
      },
    ],
  },
  {
    id: 5,
    title: "Introduction to Investing",
    description: "Understand inflation, Mutual Funds, SIPs, Index Funds, and long-term risk management.",
    badge: "Module 5",
    lessons: [
      {
        id: "mod5-les1",
        moduleId: 5,
        title: "Saving vs. Investing & Beating Inflation",
        durationMin: 8,
        intro: "Why saving your money in a bank account is safe in the short term, but guaranteed to lose value long term.",
        explanation: [
          "Saving is capital preservation for the short term (0–3 years). Your principal is safe, but returns are low (3% to 7%).",
          "Investing is wealth creation for the long term (5+ years). You purchase shares in productive assets (businesses, companies) that outpace inflation.",
          "Inflation is the silent wealth eroder: At 6% annual inflation, ₹1,00,000 today will only buy ₹55,000 worth of goods in 10 years. To grow real wealth, your returns must exceed the rate of inflation plus taxes.",
        ],
        indianExample: "Sunita kept ₹2,00,000 in a savings account at 3.5% interest for 10 years. It grew to ₹2,82,000. However, inflation during that time averaged 6.5%. Goods that cost ₹2,00,000 ten years ago now cost ₹3,75,000. Her money lost real purchasing power. Meanwhile, investing in a balanced index fund beat inflation comfortably.",
        takeaways: [
          "Keep short-term emergency funds safe in savings accounts or FDs.",
          "Invest long-term capital in equity mutual funds to beat inflation.",
          "Real return = Nominal Return minus Inflation minus Taxes.",
        ],
        relatedTopics: ["Inflation Calculator", "Compound Interest", "Index Funds"],
        quiz: [
          {
            question: "If inflation is 6% and your savings account yields 3%, what is your real annual return?",
            options: [
              "+9% real return",
              "+3% real return",
              "-3% real return (loss of purchasing power)",
              "0% return",
            ],
            correctIndex: 2,
            explanation: "Real return is Nominal Return (3%) minus Inflation (6%) = -3%. You lose 3% of real purchasing power each year.",
          },
        ],
      },
      {
        id: "mod5-les2",
        moduleId: 5,
        title: "Mutual Funds & SIPs for Beginners",
        durationMin: 9,
        intro: "You don't need to be a Wall Street stock picker to build wealth. Mutual funds do the heavy lifting for you.",
        explanation: [
          "A Mutual Fund pools money from millions of investors and invests it across a diversified basket of 50 to 100+ stocks managed by professional fund managers regulated by SEBI.",
          "A SIP (Systematic Investment Plan) is not a product—it is an automated method of investing a fixed sum (e.g. ₹1,000 or ₹5,000) every month on a set date.",
          "Rupee Cost Averaging: When markets fall, your ₹2,000 buys more units. When markets rise, your ₹2,000 buys fewer units. Over time, this smooths out market volatility and removes the temptation to guess market timing.",
        ],
        indianExample: "Karan set up an automated SIP of ₹2,500 every 5th of the month into a diversified mutual fund. During market crashes, he did not panic—his ₹2,500 simply bought more units at a discount. Over 7 years, his disciplined habit compounded into a sizeable deposit for his higher education.",
        takeaways: [
          "SIP automates your investment discipline and eliminates market timing anxiety.",
          "Mutual funds provide instant diversification across top Indian companies.",
          "Invest for horizons of 5+ years to ride out short-term market cycles.",
        ],
        relatedTopics: ["Compound Interest Simulator", "Index Funds", "Risk & Return"],
        quiz: [
          {
            question: "What is the key benefit of Rupee Cost Averaging via a monthly SIP?",
            options: [
              "It guarantees a fixed interest rate like a bank deposit",
              "It automatically buys more mutual fund units when markets drop and fewer when markets rise",
              "It eliminates all government taxes permanently",
              "It allows you to trade intraday without broker fees",
            ],
            correctIndex: 1,
            explanation: "Rupee cost averaging automatically averages out your purchase cost across market highs and lows.",
          },
        ],
      },
      {
        id: "mod5-les3",
        moduleId: 5,
        title: "Index Funds, Diversification & Managing Risk",
        durationMin: 8,
        intro: "Why Warren Buffett recommends low-cost index funds for 99% of ordinary retail investors.",
        explanation: [
          "An Index Fund simply mirrors a benchmark market index like the Nifty 50 or Sensex. If the top 50 companies in India grow, your investment grows with them.",
          "Ultra-low expense ratio: Active mutual funds charge 1% to 2% in management fees. Passive Nifty 50 Index funds charge as little as 0.1% to 0.2%, leaving significantly more wealth in your pocket over 20 years.",
          "Diversification is your only free lunch: Never put all your money in one company stock, one sector, or one asset class. Spreading investments across equity, debt, and gold reduces risk without sacrificing long-term returns.",
        ],
        indianExample: "Aman picked 3 individual hyped tech stocks, two of which collapsed by 60%. His friend Priya invested in a Nifty 50 Index Fund holding Reliance, TCS, HDFC Bank, Infosys, and 46 other market leaders. Even when individual companies struggle, the collective Indian economy drove Priya's portfolio to steady long-term growth.",
        takeaways: [
          "Nifty 50 Index funds are low-cost, transparent, and ideal for beginner investors.",
          "Diversification protects your portfolio from individual company catastrophes.",
          "Never invest money you will need within the next 3 years in the equity market.",
        ],
        relatedTopics: ["Compound Interest Simulator", "Saving vs Investing", "Inflation"],
        quiz: [
          {
            question: "Why are Index Funds often recommended over actively managed funds for beginners?",
            options: [
              "They promise 50% guaranteed returns every month",
              "They offer broad market diversification with very low expense fees",
              "They are run by the government directly",
              "They invest only in foreign companies",
            ],
            correctIndex: 1,
            explanation: "Index funds replicate broad market indices with minimal fees, making them transparent, reliable, and cost-effective for long-term wealth building.",
          },
        ],
      },
    ],
  },
  {
    id: 6,
    title: "Financial Safety & Scam Awareness",
    description: "Protect your hard-earned money from UPI frauds, Ponzi schemes, and predatory instant loan apps.",
    badge: "Module 6",
    lessons: [
      {
        id: "mod6-les1",
        moduleId: 6,
        title: "Recognizing Get-Rich-Quick & Ponzi Schemes",
        durationMin: 7,
        intro: "If an investment sounds too good to be true, it is almost certainly a scam.",
        explanation: [
          "The Golden Rule of Finance: Return is directly proportional to risk. There is no legitimate investment on earth that offers guaranteed high returns with zero risk.",
          "How Ponzi Schemes Work: Early investors are paid 'returns' using money deposited by newer investors, rather than actual business profits. When new deposits slow down, the organizers disappear with everyone's money.",
          "Warning Signs: Promises of 'guaranteed 20% to 50% monthly returns', referral commission pyramids, unregistered Telegram or WhatsApp tip channels, and unregulated crypto schemes.",
        ],
        indianExample: "A Telegram group promised 'Double your money in 25 days via AI Forex trading'. Sameer was tempted to invest ₹20,000. He checked SEBI's website and discovered the firm was unregistered. A month later, the group vanished after stealing crores from thousands of unsuspecting college students.",
        takeaways: [
          "High guaranteed returns do not exist. Fixed Deposits pay 6-7%; real equity averages 11-13% long-term.",
          "Always verify if an entity is registered with SEBI or RBI before investing any money.",
          "Never invest in schemes that require you to recruit friends to earn returns.",
        ],
        relatedTopics: ["Digital Payment Safety", "Introduction to Investing", "Good vs Bad Debt"],
        quiz: [
          {
            question: "What is the biggest red flag of a fraudulent investment scheme?",
            options: [
              "It asks you to read risk disclosure documents",
              "It promises high guaranteed returns with zero risk",
              "It is regulated by SEBI",
              "It has a lock-in period like PPF",
            ],
            correctIndex: 1,
            explanation: "Any scheme promising high guaranteed returns with zero risk is a hallmark of fraud.",
          },
        ],
      },
      {
        id: "mod6-les2",
        moduleId: 6,
        title: "Predatory Instant Loan Apps & Responsible Borrowing",
        durationMin: 8,
        intro: "How illegal digital lending apps trap young earners in debt cycles—and how to borrow responsibly.",
        explanation: [
          "In recent years, fraudulent instant loan apps on app stores lured users with 'instant ₹5,000 loan in 2 minutes with no credit check'.",
          "The Trap: They deduct high processing fees (taking ₹1,500 upfront), demand full repayment in 7 days, and charge extortionate annualized interest rates of 300% to 500%.",
          "Privacy Harassment: These illegal apps often demand full contacts and photo permissions on your phone, then harass contacts if repayments are delayed by a single day.",
          "RBI Guidelines: Only borrow from RBI-registered NBFCs or commercial banks. Genuine lenders never demand access to your entire contact list or gallery.",
        ],
        indianExample: "Rahul needed ₹4,000 for rent and downloaded an unverified instant loan app. He received only ₹2,800 after hidden cuts and was harassed with threats 5 days later. He learned to build an emergency fund of his own so he would never have to touch predatory digital lenders.",
        takeaways: [
          "Never download unverified loan apps or grant them permission to your contacts and photo gallery.",
          "Verify the lender's registered NBFC partner on the official RBI website.",
          "Build an emergency fund so you never need predatory high-interest quick loans.",
        ],
        relatedTopics: ["Building an Emergency Fund", "Good Debt vs Bad Debt", "Credit Scores"],
        quiz: [
          {
            question: "What should you check before taking any digital loan in India?",
            options: [
              "Whether the app has colorful graphics",
              "Whether the lender is an RBI-regulated bank or registered NBFC",
              "Whether they approve loans without any identity proof",
              "Whether they ask for access to your contacts list",
            ],
            correctIndex: 1,
            explanation: "Always confirm that the digital lender is affiliated with an RBI-registered bank or NBFC.",
          },
        ],
      },
      {
        id: "mod6-les3",
        moduleId: 6,
        title: "Digital Payment Fraud & UPI Safety Protocols",
        durationMin: 7,
        intro: "Learn the 5 non-negotiable rules to keep your bank account safe from cyber fraudsters.",
        explanation: [
          "Rule 1: Never share your OTP (One Time Password), UPI PIN, or Net Banking password with anyone—even someone claiming to be your bank manager.",
          "Rule 2: You NEVER need to enter your UPI PIN or scan a QR code to RECEIVE money or refunds.",
          "Rule 3: Beware of fake customer care numbers found on Google search. Always use official banking apps or verified bank websites for helplines.",
          "Rule 4: Avoid clicking on links in unsolicited SMS or WhatsApp messages claiming 'Electricity power will be cut tonight' or 'Your bank KYC is suspended'.",
          "Rule 5: If defrauded, report immediately within 24 hours to the National Cyber Crime Helpline at 1930 and file a complaint at cybercrime.gov.in.",
        ],
        indianExample: "Meera received an SMS: 'Your bank account will be blocked in 24 hours. Click this link to update KYC.' Instead of clicking the link, she checked her official banking app, verified her account was active, and reported the phishing SMS to 1930.",
        takeaways: [
          "No bank representative will ever ask for your OTP or UPI PIN.",
          "The National Cyber Crime Reporting helpline is 1930.",
          "Use screen lock and biometric security on all financial apps.",
        ],
        relatedTopics: ["How UPI Works", "Emergency Fund", "Personal Finance Fundamentals"],
        quiz: [
          {
            question: "What is the emergency helpline number in India to report cyber financial fraud?",
            options: [
              "100",
              "1930",
              "108",
              "1800-000-000",
            ],
            correctIndex: 1,
            explanation: "1930 is the official National Cyber Crime Reporting portal helpline in India for reporting financial cyber fraud.",
          },
        ],
      },
    ],
  },
];
