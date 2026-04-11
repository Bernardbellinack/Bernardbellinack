"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { BookOpen, CheckCircle } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store";
import { registerUser } from "@/store/authSlice";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

const schema = z.object({
  full_name: z.string().min(2, "Name must be at least 2 characters"),
  username: z.string().min(3, "Username must be at least 3 characters").regex(/^[a-z0-9_]+$/, "Lowercase letters, numbers, underscores only"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "At least 8 characters").regex(/[A-Z]/, "Include at least one uppercase letter"),
});

type FormData = z.infer<typeof schema>;

const PERKS = ["10,000+ free courses", "Progress tracking", "Certificates", "Mobile-friendly"];

export default function RegisterPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { isLoading, error } = useAppSelector((s) => s.auth);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    const result = await dispatch(registerUser(data));
    if (registerUser.fulfilled.match(result)) {
      router.replace("/login?registered=1");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid md:grid-cols-2 gap-8 items-center">
        {/* Left: Perks */}
        <div className="hidden md:block space-y-6">
          <Link href="/" className="inline-flex items-center gap-2 text-brand-600 font-bold text-2xl">
            <BookOpen size={28} /> LearnHub
          </Link>
          <h2 className="text-3xl font-bold text-gray-900">Start learning today. It&apos;s free.</h2>
          <ul className="space-y-3">
            {PERKS.map((p) => (
              <li key={p} className="flex items-center gap-3 text-gray-700">
                <CheckCircle size={18} className="text-success-500 shrink-0" /> {p}
              </li>
            ))}
          </ul>
        </div>

        {/* Right: Form */}
        <div className="space-y-5">
          <div className="md:hidden text-center">
            <Link href="/" className="inline-flex items-center gap-2 text-brand-600 font-bold text-xl">
              <BookOpen size={22} /> LearnHub
            </Link>
          </div>
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 space-y-5">
            <h1 className="text-xl font-semibold text-gray-900">Create your account</h1>
            {error && (
              <div className="bg-error-50 border border-error-200 text-error-700 rounded-lg px-4 py-3 text-sm">{error}</div>
            )}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input label="Full Name" error={errors.full_name?.message} {...register("full_name")} autoComplete="name" />
              <Input label="Username" error={errors.username?.message} {...register("username")} autoComplete="username" hint="Only lowercase letters, numbers, and underscores" />
              <Input label="Email" type="email" error={errors.email?.message} {...register("email")} autoComplete="email" />
              <Input label="Password" type="password" error={errors.password?.message} {...register("password")} autoComplete="new-password" hint="Min 8 chars, include at least one uppercase letter" />
              <Button type="submit" loading={isLoading} className="w-full">
                Create account
              </Button>
              <p className="text-xs text-gray-400 text-center">
                By creating an account, you agree to our Terms of Service and Privacy Policy.
              </p>
            </form>
          </div>
          <p className="text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link href="/login" className="text-brand-600 font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
