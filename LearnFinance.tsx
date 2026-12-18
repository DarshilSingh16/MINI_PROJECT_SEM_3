import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  GraduationCap,
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  ArrowRight,
  ChevronRight,
  HelpCircle,
  Sparkles,
  TrendingUp,
  Flame,
  ShieldCheck,
  Sliders,
  Check,
  X,
  RotateCcw,
  ExternalLink,
  Target,
  Loader2,
} from "lucide-react";
import api from "@/lib/api";
import { CURRICULUM_MODULES, Module, Lesson, QuizQuestion } from "@/data/curriculumData";
import CompoundInterestSimulator from "@/components/calculators/CompoundInterestSimulator";
import InflationCalculator from "@/components/calculators/InflationCalculator";
import EMICalculator from "@/components/calculators/EMICalculator";
import BudgetSimulator503020 from "@/components/calculators/BudgetSimulator503020";
import EmergencyFundCalculator from "@/components/calculators/EmergencyFundCalculator";

export default function LearnFinance() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Tab State: "CURRICULUM" or "SIMULATORS"
  const tabParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState<"CURRICULUM" | "SIMULATORS">(
    tabParam === "simulators" ? "SIMULATORS" : "CURRICULUM"
  );

  // Selected Module & Lesson
  const [selectedModuleId, setSelectedModuleId] = useState<number>(1);
  const [selectedLessonId, setSelectedLessonId] = useState<string>("mod1-les1");

  // User Progress state from backend
  const [progressMap, setProgressMap] = useState<Record<string, any>>({});
  const [loadingProgress, setLoadingProgress] = useState(true);

  // Interactive Quiz State
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [showExerciseSolution, setShowExerciseSolution] = useState(false);
  const [savingProgress, setSavingProgress] = useState(false);

  // Active Simulator Sub-tab
  const [activeSimulator, setActiveSimulator] = useState<
    "COMPOUND" | "INFLATION" | "EMI" | "BUDGET" | "EMERGENCY"
  >("COMPOUND");

  // Fetch persisted progress from backend
  const fetchProgress = async () => {
    try {
      const res = await api.get("/learning/progress/");
      const items = res.data?.items || [];
      const map: Record<string, any> = {};
      items.forEach((item: any) => {
        map[item.lesson_id] = item;
      });
      setProgressMap(map);
    } catch (err) {
      console.error("Failed to load learning progress", err);
    } finally {
      setLoadingProgress(false);
    }
  };

  useEffect(() => {
    fetchProgress();
  }, []);

  // Sync with URL query params if provided
  useEffect(() => {
    const modParam = searchParams.get("mod");
    const lesParam = searchParams.get("les");
    if (modParam && !isNaN(Number(modParam))) {
      setSelectedModuleId(Number(modParam));
    }
    if (lesParam) {
      setSelectedLessonId(`mod${modParam || 1}-les${lesParam}`);
    }
  }, [searchParams]);

  // Find active module & lesson
  const activeModule =
    CURRICULUM_MODULES.find((m) => m.id === selectedModuleId) || CURRICULUM_MODULES[0];
  const activeLesson =
    activeModule.lessons.find((l) => l.id === selectedLessonId) || activeModule.lessons[0];

  // Reset quiz state when switching lessons
  useEffect(() => {
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setShowExerciseSolution(false);
  }, [selectedLessonId]);

  const handleSelectAnswer = (qIndex: number, optionIndex: number) => {
    if (quizSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [qIndex]: optionIndex }));
  };

  const handleCompleteLesson = async () => {
    setSavingProgress(true);
    let correctCount = 0;
    const totalQuestions = activeLesson.quiz.length;

    activeLesson.quiz.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctIndex) {
        correctCount += 1;
      }
    });

    setQuizSubmitted(true);

    try {
      await api.post("/learning/progress/", {
        lesson_id: activeLesson.id,
        is_completed: true,
        quiz_score: correctCount,
        total_quiz_questions: totalQuestions,
        exercise_completed: showExerciseSolution,
      });

      // Update local state
      setProgressMap((prev) => ({
        ...prev,
        [activeLesson.id]: {
          lesson_id: activeLesson.id,
          is_completed: true,
          quiz_score: correctCount,
          total_quiz_questions: totalQuestions,
        },
      }));
    } catch (err) {
      console.error("Failed to persist lesson progress", err);
    } finally {
      setSavingProgress(false);
    }
  };

  const totalLessons = CURRICULUM_MODULES.reduce((acc, m) => acc + m.lessons.length, 0);
  const completedLessonsCount = Object.values(progressMap).filter((p) => p.is_completed).length;
  const overallPercentage = Math.round((completedLessonsCount / totalLessons) * 100);

  return (
    <div className="space-y-6 pb-12 max-w-7xl">
      {/* Header & Modes */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-[#E8E8DF]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl md:text-[28px] font-bold text-[#26332C] tracking-tight">
              Learn Finance: Structured Curriculum & Tools
            </h1>
            <span className="text-[11px] font-semibold bg-[#EBF0EA] text-[#315B43] px-2 py-0.5 rounded-full border border-[#D0DDD0]">
              India-First Financial Literacy
            </span>
          </div>
          <p className="text-xs text-[#788078] mt-1">
            Master the rules of money, build healthy financial habits, and experiment with interactive financial calculators.
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex items-center gap-1 bg-[#F6F5F0] p-1 rounded-lg border border-[#E8E8DF]">
          <button
            type="button"
            onClick={() => {
              setActiveTab("CURRICULUM");
              setSearchParams({ tab: "curriculum" });
            }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all ${
              activeTab === "CURRICULUM"
                ? "bg-white text-[#315B43] shadow-2xs"
                : "text-[#788078] hover:text-[#26332C]"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Curriculum Modules ({completedLessonsCount}/{totalLessons})
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("SIMULATORS");
              setSearchParams({ tab: "simulators" });
            }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all ${
              activeTab === "SIMULATORS"
                ? "bg-white text-[#315B43] shadow-2xs"
                : "text-[#788078] hover:text-[#26332C]"
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            Interactive Simulators (5 Tools)
          </button>
        </div>
      </div>

      {/* Progress Bar Header */}
      <Card className="p-4 bg-white border border-[#E8E8DF] rounded-xl shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#EBF0EA] text-[#315B43] flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-[#26332C]">
              Your Financial Literacy Journey
            </div>
            <div className="text-[11px] text-[#788078]">
              {completedLessonsCount} of {totalLessons} lessons mastered across 6 foundational modules
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-64">
          <div className="flex-1 h-2.5 bg-[#F0F0EB] rounded-full overflow-hidden">
            <div
              style={{ width: `${overallPercentage}%` }}
              className="h-full bg-[#315B43] rounded-full transition-all duration-300"
            />
          </div>
          <span className="text-xs font-bold text-[#315B43] whitespace-nowrap">
            {overallPercentage}% Done
          </span>
        </div>
      </Card>

      {/* TAB 1: STRUCTURED CURRICULUM */}
      {activeTab === "CURRICULUM" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Module & Lesson Directory */}
          <div className="lg:col-span-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#788078] px-1">
              Curriculum Modules (6)
            </h3>

            <div className="space-y-2">
              {CURRICULUM_MODULES.map((mod) => {
                const isSelectedMod = mod.id === selectedModuleId;
                const modCompletedLessons = mod.lessons.filter(
                  (l) => progressMap[l.id]?.is_completed
                ).length;

                return (
                  <Card
                    key={mod.id}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                      isSelectedMod
                        ? "bg-[#FAF9F5] border-[#315B43] shadow-xs"
                        : "bg-white border-[#E8E8DF] hover:border-[#315B43]/40"
                    }`}
                    onClick={() => {
                      setSelectedModuleId(mod.id);
                      setSelectedLessonId(mod.lessons[0].id);
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#315B43]">
                        {mod.badge}
                      </span>
                      <span className="text-[11px] font-semibold text-[#788078]">
                        {modCompletedLessons}/{mod.lessons.length} Done
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-[#26332C] mt-1">{mod.title}</h4>
                    <p className="text-[11px] text-[#788078] mt-0.5 line-clamp-1">
                      {mod.description}
                    </p>

                    {/* Lesson List if expanded */}
                    {isSelectedMod && (
                      <div className="mt-3 pt-2.5 border-t border-[#E8E8DF] space-y-1">
                        {mod.lessons.map((les) => {
                          const isLesActive = les.id === selectedLessonId;
                          const isDone = progressMap[les.id]?.is_completed;

                          return (
                            <button
                              key={les.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedLessonId(les.id);
                              }}
                              className={`w-full text-left p-2 rounded-lg text-xs font-medium flex items-center justify-between transition-colors ${
                                isLesActive
                                  ? "bg-[#315B43] text-white font-semibold"
                                  : "text-[#26332C] hover:bg-[#F0F0EB]"
                              }`}
                            >
                              <span className="truncate pr-2">{les.title}</span>
                              {isDone ? (
                                <CheckCircle2
                                  className={`w-3.5 h-3.5 shrink-0 ${
                                    isLesActive ? "text-white" : "text-[#315B43]"
                                  }`}
                                />
                              ) : (
                                <span
                                  className={`text-[10px] shrink-0 ${
                                    isLesActive ? "text-[#D0DDD0]" : "text-[#788078]"
                                  }`}
                                >
                                  {les.durationMin}m
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Right Column: Active Lesson Content */}
          <Card className="lg:col-span-8 p-6 bg-white border border-[#E8E8DF] rounded-2xl shadow-2xs space-y-6">
            {/* Lesson Title & Metadata */}
            <div className="border-b border-[#E8E8DF] pb-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#315B43]">
                  {activeModule.badge} &bull; {activeModule.title}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#788078] flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {activeLesson.durationMin} Min Read
                  </span>
                  {progressMap[activeLesson.id]?.is_completed && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#EBF0EA] text-[#315B43] border border-[#D0DDD0] flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Completed
                    </span>
                  )}
                </div>
              </div>

              <h2 className="text-xl md:text-2xl font-bold text-[#26332C] tracking-tight">
                {activeLesson.title}
              </h2>
              <p className="text-xs text-[#525E57] italic leading-relaxed">
                "{activeLesson.intro}"
              </p>
            </div>

            {/* Beginner-Friendly Explanation */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#788078]">
                Concept Breakdown
              </h3>
              <div className="space-y-2.5 text-xs text-[#26332C] leading-relaxed">
                {activeLesson.explanation.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </div>

            {/* Practical Indian Rupee (₹) Real-Life Example */}
            <div className="p-4 bg-[#FAF9F5] rounded-xl border border-[#E8E8DF] space-y-1.5 text-xs">
              <div className="font-bold text-[#315B43] flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
                <Sparkles className="w-4 h-4 text-[#315B43]" /> Practical Indian Rupee (₹) Scenario
              </div>
              <p className="text-[#26332C] leading-relaxed pt-1">
                {activeLesson.indianExample}
              </p>
            </div>

            {/* Important Takeaways */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#788078]">
                Key Takeaways
              </h3>
              <ul className="space-y-1.5 text-xs text-[#26332C]">
                {activeLesson.takeaways.map((takeaway, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#315B43] shrink-0 mt-0.5" />
                    <span>{takeaway}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Practical Exercise (If Available) */}
            {activeLesson.exercise && (
              <div className="p-4 bg-[#F6F5F0] rounded-xl border border-[#E8E8DF] space-y-2 text-xs">
                <div className="font-bold text-[#26332C] flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-[#315B43]" /> Actionable Mini-Exercise:
                </div>
                <p className="text-[#525E57]">{activeLesson.exercise.prompt}</p>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setShowExerciseSolution(!showExerciseSolution)}
                    className="text-xs font-semibold text-[#315B43] hover:underline"
                  >
                    {showExerciseSolution ? "Hide Sample Solution" : "View Sample Walkthrough"}
                  </button>

                  {showExerciseSolution && (
                    <div className="mt-2 p-2.5 bg-white rounded-lg border border-[#E8E8DF] text-xs text-[#26332C]">
                      <strong>Walkthrough:</strong> {activeLesson.exercise.sampleSolution}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Interactive Knowledge Quiz */}
            <div className="p-5 bg-white rounded-xl border border-[#E8E8DF] space-y-4 shadow-2xs">
              <div className="flex items-center justify-between border-b border-[#E8E8DF] pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#26332C] flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-[#315B43]" /> Knowledge Check Quiz
                </h3>
                <span className="text-[11px] text-[#788078]">
                  {activeLesson.quiz.length} Question(s)
                </span>
              </div>

              <div className="space-y-4">
                {activeLesson.quiz.map((q, qIdx) => {
                  const userAnswer = selectedAnswers[qIdx];
                  const isAnswered = userAnswer !== undefined;
                  const isCorrect = userAnswer === q.correctIndex;

                  return (
                    <div key={qIdx} className="space-y-2 text-xs">
                      <p className="font-semibold text-[#26332C]">
                        {qIdx + 1}. {q.question}
                      </p>

                      <div className="space-y-1.5">
                        {q.options.map((opt, optIdx) => {
                          const isOptionSelected = userAnswer === optIdx;
                          let btnStyle = "bg-[#FAF9F5] border-[#E8E8DF] text-[#26332C] hover:bg-[#F0F0EB]";

                          if (quizSubmitted) {
                            if (optIdx === q.correctIndex) {
                              btnStyle = "bg-[#EBF0EA] border-[#315B43] text-[#315B43] font-bold";
                            } else if (isOptionSelected && !isCorrect) {
                              btnStyle = "bg-[#FDF2F0] border-[#C77C69] text-[#A63D2E]";
                            }
                          } else if (isOptionSelected) {
                            btnStyle = "bg-[#315B43] text-white border-[#315B43] font-semibold";
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() => handleSelectAnswer(qIdx, optIdx)}
                              disabled={quizSubmitted}
                              className={`w-full text-left p-2.5 rounded-lg border text-xs transition-all flex items-center justify-between ${btnStyle}`}
                            >
                              <span>{opt}</span>
                              {quizSubmitted && optIdx === q.correctIndex && (
                                <Check className="w-3.5 h-3.5 text-[#315B43]" />
                              )}
                              {quizSubmitted && isOptionSelected && !isCorrect && (
                                <X className="w-3.5 h-3.5 text-[#C77C69]" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {quizSubmitted && (
                        <div className="p-2.5 bg-[#FAF9F5] rounded-lg border border-[#E8E8DF] text-[11px] text-[#525E57] mt-1.5 leading-relaxed">
                          <strong>Explanation:</strong> {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Complete Lesson & Submit Quiz Button */}
              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-[11px] text-[#788078]">
                  {quizSubmitted
                    ? "Progress persisted to your profile."
                    : "Select your answers and mark lesson complete."}
                </span>

                <Button
                  size="sm"
                  onClick={handleCompleteLesson}
                  disabled={savingProgress || quizSubmitted}
                  className="bg-[#315B43] hover:bg-[#254834] text-white text-xs h-9 px-4 font-semibold"
                >
                  {savingProgress ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                  ) : quizSubmitted ? (
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                  )}
                  {quizSubmitted ? "Lesson Completed ✓" : "Verify & Complete Lesson"}
                </Button>
              </div>
            </div>

            {/* Related Topics & Calculator Deep Links */}
            <div className="pt-2 border-t border-[#E8E8DF] flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5 text-[#788078] flex-wrap">
                <span className="font-semibold text-[#26332C]">Related Concepts:</span>
                {activeLesson.relatedTopics.map((topic, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded bg-[#F6F5F0] border border-[#E8E8DF] text-[11px]"
                  >
                    {topic}
                  </span>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setActiveTab("SIMULATORS")}
                className="text-xs font-semibold text-[#315B43] hover:underline flex items-center gap-1"
              >
                Open Simulators <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 2: INTERACTIVE SIMULATORS (SECTION 5) */}
      {activeTab === "SIMULATORS" && (
        <div className="space-y-6">
          {/* Sub-navigation for Simulators */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-[#E8E8DF]">
            <button
              type="button"
              onClick={() => setActiveSimulator("COMPOUND")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                activeSimulator === "COMPOUND"
                  ? "bg-[#315B43] text-white shadow-2xs"
                  : "bg-white border border-[#E8E8DF] text-[#26332C] hover:bg-[#F0F0EB]"
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              Compound Interest Simulator
            </button>

            <button
              type="button"
              onClick={() => setActiveSimulator("INFLATION")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                activeSimulator === "INFLATION"
                  ? "bg-[#315B43] text-white shadow-2xs"
                  : "bg-white border border-[#E8E8DF] text-[#26332C] hover:bg-[#F0F0EB]"
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              Inflation Calculator
            </button>

            <button
              type="button"
              onClick={() => setActiveSimulator("EMI")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                activeSimulator === "EMI"
                  ? "bg-[#315B43] text-white shadow-2xs"
                  : "bg-white border border-[#E8E8DF] text-[#26332C] hover:bg-[#F0F0EB]"
              }`}
            >
              <Calculator className="w-3.5 h-3.5" />
              EMI & Interest Cost
            </button>

            <button
              type="button"
              onClick={() => setActiveSimulator("BUDGET")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                activeSimulator === "BUDGET"
                  ? "bg-[#315B43] text-white shadow-2xs"
                  : "bg-white border border-[#E8E8DF] text-[#26332C] hover:bg-[#F0F0EB]"
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              50/30/20 Budget Allocator
            </button>

            <button
              type="button"
              onClick={() => setActiveSimulator("EMERGENCY")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                activeSimulator === "EMERGENCY"
                  ? "bg-[#315B43] text-white shadow-2xs"
                  : "bg-white border border-[#E8E8DF] text-[#26332C] hover:bg-[#F0F0EB]"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Emergency Fund Sizer
            </button>
          </div>

          {/* Render Active Simulator */}
          <div>
            {activeSimulator === "COMPOUND" && <CompoundInterestSimulator />}
            {activeSimulator === "INFLATION" && <InflationCalculator />}
            {activeSimulator === "EMI" && <EMICalculator />}
            {activeSimulator === "BUDGET" && <BudgetSimulator503020 />}
            {activeSimulator === "EMERGENCY" && <EmergencyFundCalculator />}
          </div>
        </div>
      )}
    </div>
  );
}
