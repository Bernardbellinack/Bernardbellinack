"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAppDispatch } from "@/store";
import { createCourse } from "@/store/courseSlice";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { CourseLevel } from "@/types";

const schema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  short_description: z.string().max(200).optional(),
  level: z.enum(["beginner", "intermediate", "advanced"] as const),
  category: z.string().min(1, "Category is required"),
  price: z.coerce.number().min(0),
  is_free: z.boolean(),
});

type FormData = z.infer<typeof schema>;

interface CourseFormProps {
  onSuccess?: () => void;
}

export default function CourseForm({ onSuccess }: CourseFormProps) {
  const dispatch = useAppDispatch();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { level: "beginner", price: 0, is_free: true },
  });

  const isFree = watch("is_free");

  const onSubmit = async (data: FormData) => {
    const result = await dispatch(createCourse(data));
    if (createCourse.fulfilled.match(result)) {
      onSuccess?.();
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Course Title" error={errors.title?.message} {...register("title")} placeholder="e.g., Complete Python Bootcamp" />

      <div className="space-y-1">
        <label className="block text-sm font-medium text-gray-700">Description</label>
        <textarea
          {...register("description")}
          rows={4}
          className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          placeholder="What will students learn?"
        />
        {errors.description && <p className="text-xs text-error-500">{errors.description.message}</p>}
      </div>

      <Input label="Short Description (optional)" error={errors.short_description?.message} {...register("short_description")} placeholder="One-liner about the course" />

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700">Level</label>
          <select {...register("level")} className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500">
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>
        <Input label="Category" error={errors.category?.message} {...register("category")} placeholder="e.g., Programming" />
      </div>

      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" {...register("is_free")} className="rounded border-gray-300 text-brand-600 focus:ring-brand-500" />
          <span className="text-sm font-medium text-gray-700">Free course</span>
        </label>
        {!isFree && (
          <Input label="" {...register("price")} type="number" step="0.01" placeholder="Price (USD)" className="w-32" />
        )}
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" loading={isSubmitting}>Create Course</Button>
      </div>
    </form>
  );
}
