"use client";
import { useState, useRef } from "react";
import { Exercise } from "@/types";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface MultipleChoiceProps {
  exercise: Exercise;
  onSubmit: (answer: string, timeSpent: number) => void;
  isSubmitting: boolean;
}

export default function MultipleChoice({ exercise, onSubmit, isSubmitting }: MultipleChoiceProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const startTime = useRef(Date.now());

  const choices = exercise.choices ?? [];

  const handleSubmit = () => {
    if (selected === null) return;
    const seconds = Math.floor((Date.now() - startTime.current) / 1000);
    onSubmit(selected.toString(), seconds);
  };

  return (
    <div className="space-y-3">
      <div className="grid gap-2">
        {choices.map((choice, idx) => (
          <button
            key={idx}
            onClick={() => setSelected(idx)}
            className={cn(
              "flex items-center gap-3 w-full p-3 rounded-lg border text-sm text-left transition-all",
              selected === idx
                ? "border-brand-500 bg-brand-50 text-brand-700"
                : "border-gray-200 hover:border-brand-300 hover:bg-gray-50"
            )}
          >
            <span className={cn(
              "flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold",
              selected === idx ? "border-brand-500 bg-brand-500 text-white" : "border-gray-300 text-gray-500"
            )}>
              {String.fromCharCode(65 + idx)}
            </span>
            {choice}
          </button>
        ))}
      </div>
      <Button
        onClick={handleSubmit}
        disabled={selected === null}
        loading={isSubmitting}
        className="w-full"
      >
        Submit Answer
      </Button>
    </div>
  );
}
