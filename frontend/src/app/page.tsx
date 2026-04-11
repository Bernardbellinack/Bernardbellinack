import Link from "next/link";
import { BookOpen, Star, Users, Award, ArrowRight, Play, CheckCircle } from "lucide-react";
import Button from "@/components/ui/Button";
import Navbar from "@/components/layout/Navbar";

const FEATURES = [
  { icon: BookOpen, title: "10,000+ Courses", desc: "Expert-led courses across every domain — from coding to creativity." },
  { icon: Play,     title: "HD Video Lessons", desc: "Crystal-clear video lectures with progress tracking and resume support." },
  { icon: Star,     title: "Interactive Exercises", desc: "Auto-graded quizzes and exercises to reinforce learning in real time." },
  { icon: Award,    title: "Certificates", desc: "Earn verifiable certificates to showcase your skills to employers." },
];

const STATS = [
  { value: "500K+", label: "Students" },
  { value: "10K+",  label: "Courses" },
  { value: "2K+",   label: "Instructors" },
  { value: "98%",   label: "Satisfaction" },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-brand-900 via-brand-800 to-brand-600 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_30%_50%,white,transparent_60%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 relative">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 text-sm font-medium">
              <Star size={14} className="text-warning-400 fill-warning-400" />
              Trusted by 500,000+ learners worldwide
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight">
              Learn Without <span className="text-brand-300">Limits.</span>
            </h1>
            <p className="text-lg md:text-xl text-brand-100 leading-relaxed max-w-xl">
              Master new skills with world-class instructors, hands-on exercises,
              and certificates that employers recognise.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link href="/courses">
                <Button size="lg" className="bg-white text-brand-700 hover:bg-brand-50 w-full sm:w-auto">
                  Explore Courses <ArrowRight size={18} />
                </Button>
              </Link>
              <Link href="/register">
                <Button size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/10 w-full sm:w-auto">
                  Start for Free
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-gray-100 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {STATS.map((s) => (
              <div key={s.label}>
                <p className="text-3xl font-extrabold text-brand-600">{s.value}</p>
                <p className="text-sm text-gray-500 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold text-gray-900">Everything you need to learn effectively</h2>
          <p className="mt-3 text-gray-500 max-w-xl mx-auto">
            A platform built around the science of learning — not just video playback.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow text-center space-y-3">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-brand-50 text-brand-600 mx-auto">
                  <Icon size={22} />
                </div>
                <h3 className="font-semibold text-gray-900">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-brand-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-6">
          <h2 className="text-3xl font-bold">Ready to start learning?</h2>
          <p className="text-brand-100">Join hundreds of thousands of students already on LearnHub.</p>
          <div className="flex justify-center gap-4">
            <Link href="/register">
              <Button size="lg" className="bg-white text-brand-700 hover:bg-brand-50">
                Create free account
              </Button>
            </Link>
          </div>
          <div className="flex justify-center gap-6 text-sm text-brand-200 pt-2">
            {["No credit card required", "Cancel anytime", "1,000+ free courses"].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <CheckCircle size={14} className="text-brand-300" /> {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-2 text-white font-bold text-lg mb-4">
            <BookOpen size={20} /> LearnHub
          </div>
          <p className="text-sm">© {new Date().getFullYear()} LearnHub. Built with Next.js & FastAPI.</p>
        </div>
      </footer>
    </div>
  );
}
