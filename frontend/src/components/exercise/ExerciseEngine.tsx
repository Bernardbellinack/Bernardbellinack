"use client";
import { useState, useEffect, useCallback } from "react";
import { exercisesApi } from "@/lib/api";
import { Exercise, AnswerResult } from "@/types";
import MultipleChoice from "./MultipleChoice";
import TextAnswer from "./TextAnswer";
import { Card, CardContent } from "@/components/ui/Card";
import { CheckCircle, XCircle, Lightbulb, ChevronRight } from "lucide-react";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface ExerciseEngineProps {
  lessonId: string;
  onAllComplete?: (totalPoints: number) => void;
}

export default function ExerciseEngine({ lessonId, onAllComplete }: ExerciseEngineProps) {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState<Record<string, AnswerResult>>({});
  const [showHint, setShowHint] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    exercisesApi.listByLesson(lessonId).then(({ data }) => {
      setExercises(data);
      setIsLoading(false);
    });
  }, [lessonId]);

  const current = exercises[currentIndex];
  const result = current ? results[current.id] : undefined;
  const isLast = currentIndex === exercises.length - 1;
  const totalEarned = Object.values(results).reduce((s, r) => s + r.points_earned, 0);

  const handleSubmit = useCallback(async (answer: string, timeSpent: number) => {
    if (!current || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const { data } = await exercisesApi.submit(current.id, { answer, time_spent_seconds: timeSpent });
      setResults((prev) => ({ ...prev, [current.id]: data }));
    } finally {
      setIsSubmitting(false);
    }
  }, [current, isSubmitting]);

  const handleNext = () => {
    if (isLast) {
      onAllComplete?.(totalEarned);
    } else {
      setCurrentIndex((i) => i + 1);
      setShowHint(false);
    }
  };

  if (isLoading) return <div className="text-center py-8 text-gray-500">Loading exercises…</div>;
  if (exercises.length === 0) return <div className="text-center py-8 text-gray-500">No exercises for this lesson.</div>;

  return (
    <div className="space-y-4">
      {/* Progress header */}
      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>Exercise {currentIndex + 1} of {exercises.length}</span>
        <span className="font-medium text-brand-600">{totalEarned} pts earned</span>
      </div>
      <div className="w-full h-1.5 bg-gray-200 rounded-full">
        <div
          className="h-full bg-brand-500 rounded-full transition-all duration-300"
          style={{ width: `${((currentIndex + (result ? 1 : 0)) / exercises.length) * 100}%` }}
        />
      </div>

      {/* Exercise card */}
      <Card>
        <CardContent className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <h3 className="font-semibold text-gray-900">{current.question}</h3>
            <span className="shrink-0 text-xs font-medium text-brand-600 bg-brand-50 px-2 py-1 rounded-full">
              {current.points} pts
            </span>
          </div>

          {/* Answer component */}
          {!result && (
            <>
              {current.exercise_type === "multiple_choice" ? (
                <MultipleChoice exercise={current} onSubmit={handleSubmit} isSubmitting={isSubmitting} />
              ) : (
                <TextAnswer exercise={current} onSubmit={handleSubmit} isSubmitting={isSubmitting} />
              )}
            </>
          )}

          {/* Result */}
          {result && (
            <div className={cn(
              "flex items-start gap-3 p-4 rounded-lg",
              result.is_correct ? "bg-success-50 text-success-700" : "bg-error-50 text-error-700"
            )}>
              {result.is_correct
                ? <CheckCircle size={20} className="shrink-0 mt-0.5" />
                : <XCircle size={20} className="shrink-0 mt-0.5" />
              }
              <div className="space-y-1">
                <p className="font-medium">{result.is_correct ? "Correct!" : "Not quite."}</p>
                {!result.is_correct && result.correct_answer && (
                  <p className="text-sm">Correct answer: <strong>{result.correct_answer}</strong></p>
                )}
                {result.explanation && <p className="text-sm opacity-80">{result.explanation}</p>}
              </div>
            </div>
          )}

          {/* Hint */}
          {!result && current.hint && (
            <button
              onClick={() => setShowHint(!showHint)}
              className="flex items-center gap-1.5 text-sm text-warning-700 hover:text-warning-800"
            >
              <Lightbulb size={15} />
              {showHint ? "Hide hint" : "Show hint"}
            </button>
          )}
          {showHint && current.hint && (
            <div className="bg-warning-50 border border-warning-200 rounded-lg p-3 text-sm text-warning-800">
              {current.hint}
            </div>
          )}

          {/* Next */}
          {result && (
            <div className="flex justify-end">
              <Button onClick={handleNext} size="sm">
                {isLast ? "Finish" : "Next"} <ChevronRight size={16} />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
