import Link from "next/link";
import {
  BookOpen, ArrowRight, CheckCircle, Star, Users, Award, Play,
  Calculator, FlaskConical, Cpu, Globe, TrendingUp, Palette,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Navbar from "@/components/layout/Navbar";

const SUBJECTS = [
  { icon: Calculator,   label: "Math",          color: "bg-[#1C758A]",  href: "/courses?category=math" },
  { icon: FlaskConical, label: "Science",        color: "bg-[#6A9B41]",  href: "/courses?category=science" },
  { icon: Cpu,          label: "Computing",      color: "bg-[#A347BA]",  href: "/courses?category=computing" },
  { icon: Globe,        label: "Humanities",     color: "bg-[#6A4C2B]",  href: "/courses?category=humanities" },
  { icon: TrendingUp,   label: "Economics",      color: "bg-[#E07D10]",  href: "/courses?category=economics" },
  { icon: Palette,      label: "Arts",           color: "bg-[#C44D29]",  href: "/courses?category=arts" },
  { icon: BookOpen,     label: "Reading",        color: "bg-[#3B6E8C]",  href: "/courses?category=reading" },
  { icon: Star,         label: "Test Prep",      color: "bg-[#543B73]",  href: "/courses?category=test-prep" },
];

const WHY = [
  {
    title: "Personalized learning",
    desc: "Students practice at their own pace, first filling in gaps in their understanding and then accelerating their learning.",
    color: "bg-brand-50 text-brand-600",
  },
  {
    title: "Trusted content",
    desc: "Created by experts, our library of trusted practice and lessons covers math, science, and more. Always free for learners.",
    color: "bg-[#f0faf7] text-[#14BF96]",
  },
  {
    title: "Tools to empower teachers",
    desc: "With real-time data, teachers can identify gaps in student understanding and adjust instruction accordingly.",
    color: "bg-purple-50 text-purple-600",
  },
];

const STATS = [
  { value: "140M+", label: "registered users" },
  { value: "190+",  label: "countries & territories" },
  { value: "50+",   label: "languages" },
  { value: "Free",  label: "forever, for everyone" },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* ── Hero ──────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-white pt-16 pb-24">
        {/* decorative blobs */}
        <div className="pointer-events-none absolute -top-32 -right-32 w-96 h-96 rounded-full bg-brand-50 opacity-60" />
        <div className="pointer-events-none absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-[#f0faf7] opacity-70" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            {/* Text */}
            <div className="flex-1 space-y-7">
              <div className="inline-flex items-center gap-2 bg-brand-50 text-brand-700 rounded-full px-4 py-1.5 text-sm font-semibold">
                <CheckCircle size={14} /> 100 % gratuit, pour toujours
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight text-gray-900">
                Pour chaque élève,{" "}
                <span className="text-brand-600">chaque classe.</span>{" "}
                <span className="text-[#14BF96]">De vrais résultats.</span>
              </h1>
              <p className="text-lg text-gray-600 max-w-xl leading-relaxed">
                LearnHub offre une éducation gratuite et de classe mondiale à tous,
                partout dans le monde. Des exercices interactifs, des cours vidéo et
                un tableau de bord personnalisé permettent aux apprenants d&apos;aller
                à leur propre rythme.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/register">
                  <Button size="lg" className="bg-brand-600 hover:bg-brand-700 text-white shadow-lg shadow-brand-200">
                    Commencer maintenant <ArrowRight size={18} />
                  </Button>
                </Link>
                <Link href="/courses">
                  <Button size="lg" variant="outline">
                    Explorer les cours
                  </Button>
                </Link>
              </div>
              <div className="flex flex-wrap gap-4 text-sm text-gray-500 pt-2">
                {["Sans inscription requise", "Aucune publicité", "Certifications gratuites"].map((t) => (
                  <span key={t} className="flex items-center gap-1.5">
                    <CheckCircle size={14} className="text-[#14BF96]" /> {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Illustration placeholder — colorful subject tiles arranged in a grid */}
            <div className="flex-1 grid grid-cols-2 gap-3 max-w-sm w-full">
              {SUBJECTS.slice(0, 4).map((s) => {
                const Icon = s.icon;
                return (
                  <Link key={s.label} href={s.href}>
                    <div className={`${s.color} rounded-2xl p-6 text-white flex flex-col items-center gap-3 hover:opacity-90 transition-opacity cursor-pointer aspect-square justify-center`}>
                      <Icon size={36} />
                      <span className="font-semibold text-sm">{s.label}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats ──────────────────────────────────────────────── */}
      <section className="bg-brand-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {STATS.map((s) => (
              <div key={s.label}>
                <p className="text-3xl font-extrabold">{s.value}</p>
                <p className="text-sm text-brand-200 mt-1 capitalize">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Subjects grid ──────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900">Explorez nos matières</h2>
          <p className="mt-3 text-gray-500 max-w-xl mx-auto">
            Des maths fondamentales aux sciences avancées — choisissez votre domaine et commencez.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
          {SUBJECTS.map((s) => {
            const Icon = s.icon;
            return (
              <Link key={s.label} href={s.href}>
                <div className="flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-100 hover:border-gray-300 hover:shadow-md transition-all cursor-pointer text-center group">
                  <div className={`${s.color} rounded-xl p-3 text-white group-hover:scale-105 transition-transform`}>
                    <Icon size={22} />
                  </div>
                  <span className="text-xs font-medium text-gray-700">{s.label}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ── Why LearnHub ───────────────────────────────────────── */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Pourquoi LearnHub ?</h2>
            <p className="mt-3 text-gray-500 max-w-xl mx-auto">
              Nous croyons qu&apos;une éducation de classe mondiale devrait être accessible à tous,
              pas seulement à quelques-uns.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {WHY.map((w) => (
              <div key={w.title} className="bg-white rounded-2xl border border-gray-100 p-8 shadow-sm space-y-4">
                <div className={`inline-flex p-3 rounded-xl ${w.color}`}>
                  <CheckCircle size={22} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">{w.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Role CTAs ──────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-10">Je suis un…</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              role: "Élève",
              desc: "Apprends à ton propre rythme avec des leçons vidéo et des exercices interactifs adaptés à ton niveau.",
              href: "/register",
              cta: "Commencer à apprendre",
              bg: "bg-brand-600",
            },
            {
              role: "Enseignant",
              desc: "Suis la progression de tes élèves en temps réel, identifie les lacunes et adapte tes cours.",
              href: "/register?role=teacher",
              cta: "Accès enseignant",
              bg: "bg-[#14BF96]",
            },
            {
              role: "Parent",
              desc: "Encourage tes enfants et suis leur avancement scolaire depuis un tableau de bord dédié.",
              href: "/register",
              cta: "Créer un compte",
              bg: "bg-[#A347BA]",
            },
          ].map((item) => (
            <div key={item.role} className="rounded-2xl border border-gray-200 overflow-hidden shadow-sm group hover:shadow-md transition-shadow">
              <div className={`${item.bg} p-6 text-white`}>
                <h3 className="text-2xl font-bold">{item.role}</h3>
              </div>
              <div className="p-6 space-y-4 bg-white">
                <p className="text-gray-600 text-sm leading-relaxed">{item.desc}</p>
                <Link href={item.href}>
                  <Button variant="secondary" size="sm" className="w-full justify-center">
                    {item.cta} <ArrowRight size={14} />
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Final CTA banner ───────────────────────────────────── */}
      <section className="bg-gray-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-6">
          <h2 className="text-3xl font-bold">Prêt à commencer ?</h2>
          <p className="text-gray-400">Rejoins des millions d&apos;apprenants dans plus de 190 pays.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/register">
              <Button size="lg" className="bg-brand-600 hover:bg-brand-700 text-white">
                Créer un compte gratuit
              </Button>
            </Link>
            <Link href="/courses">
              <Button size="lg" variant="outline" className="border-gray-600 text-gray-300 hover:bg-gray-800 hover:text-white">
                <Play size={16} /> Voir les cours
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────────── */}
      <footer className="bg-gray-950 text-gray-500 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2 text-white font-bold text-xl">
              <BookOpen size={22} className="text-brand-400" />
              <span>LearnHub</span>
            </div>
            <div className="flex flex-wrap gap-6 text-sm">
              {["Cours", "Enseignants", "À propos", "Blog", "Carrières"].map((t) => (
                <Link key={t} href="#" className="hover:text-white transition-colors">{t}</Link>
              ))}
            </div>
            <p className="text-xs">© {new Date().getFullYear()} LearnHub. Gratuit pour toujours.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
