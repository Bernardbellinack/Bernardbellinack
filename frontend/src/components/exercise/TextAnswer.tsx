"use client";
import { useState, useRef } from "react";
import { Exercise } from "@/types";
import Button from "@/components/ui/Button";

interface TextAnswerProps {
  exercise: Exercise;
  onSubmit: (answer: string, timeSpent: number) => void;
  isSubmitting: boolean;
}

export default function TextAnswer({ exercise, onSubmit, isSubmitting }: TextAnswerProps) {
  const [answer, setAnswer] = useState("");
  const startTime = useRef(Date.now());

  const handleSubmit = () => {
    if (!answer.trim()) return;
    const seconds = Math.floor((Date.now() - startTime.current) / 1000);
    onSubmit(answer.trim(), seconds);
  };

  const isNumeric = exercise.exercise_type === "numeric";

  return (
    <div className="space-y-3">
      {isNumeric ? (
        <input
          type="number"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Enter your numeric answer"
          className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          step="any"
        />
      ) : (
        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          rows={3}
          placeholder="Type your answer here…"
          className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
          onKeyDown={(e) => { if (e.key === "Enter" && e.ctrlKey) handleSubmit(); }}
        />
      )}
      <Button
        onClick={handleSubmit}
        disabled={!answer.trim()}
        loading={isSubmitting}
        className="w-full"
      >
        Submit Answer
      </Button>
    </div>
  );
}
