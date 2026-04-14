"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, Bell, User, LogOut, ChevronDown, Settings, Search } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useAppDispatch } from "@/store";
import { logout } from "@/store/authSlice";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const SUBJECTS = [
  { label: "Maths",        href: "/courses?category=math" },
  { label: "Sciences",     href: "/courses?category=science" },
  { label: "Informatique", href: "/courses?category=computing" },
  { label: "Humanités",    href: "/courses?category=humanities" },
  { label: "Économie",     href: "/courses?category=economics" },
];

export default function Navbar() {
  const { user, isAuthenticated } = useAuth();
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");

  const handleLogout = () => {
    dispatch(logout());
    router.push("/");
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) router.push(`/courses?search=${encodeURIComponent(search.trim())}`);
  };

  return (
    <nav className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
      {/* Main bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
              <BookOpen size={18} className="text-white" />
            </div>
            <span className="font-extrabold text-gray-900 text-lg tracking-tight hidden sm:block">
              Learn<span className="text-brand-600">Hub</span>
            </span>
          </Link>

          {/* Search */}
          <form onSubmit={handleSearch} className="flex-1 max-w-xl hidden md:flex">
            <div className="relative w-full">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher un cours…"
                className="w-full pl-9 pr-4 py-2 text-sm bg-gray-100 border border-transparent rounded-full focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white focus:border-brand-300 transition-all"
              />
            </div>
          </form>

          {/* Spacer on mobile */}
          <div className="flex-1 md:hidden" />

          {/* Right side */}
          <div className="flex items-center gap-2">
            {isAuthenticated && user ? (
              <>
                {user.role === "teacher" && (
                  <Link href="/teacher" className="hidden sm:block text-sm font-medium text-gray-600 hover:text-brand-600 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors">
                    Mes cours
                  </Link>
                )}
                {user.role === "admin" && (
                  <Link href="/admin" className="hidden sm:block text-sm font-medium text-gray-600 hover:text-brand-600 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors">
                    Admin
                  </Link>
                )}
                <button className="p-2 text-gray-500 hover:text-brand-600 hover:bg-gray-100 rounded-lg relative">
                  <Bell size={18} />
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-500 rounded-full" />
                </button>

                {/* User menu */}
                <div className="relative">
                  <button
                    onClick={() => setMenuOpen(!menuOpen)}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-gray-100 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-white text-sm font-bold">
                      {(user.full_name?.[0] ?? user.username[0]).toUpperCase()}
                    </div>
                    <span className="hidden sm:block text-sm font-medium text-gray-700 max-w-[100px] truncate">
                      {user.full_name ?? user.username}
                    </span>
                    <ChevronDown size={14} className={cn("text-gray-400 transition-transform", menuOpen && "rotate-180")} />
                  </button>

                  {menuOpen && (
                    <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl border border-gray-200 shadow-xl py-1.5 animate-fade-in z-50">
                      <div className="px-4 py-2 border-b border-gray-100 mb-1">
                        <p className="text-xs text-gray-500">Connecté en tant que</p>
                        <p className="text-sm font-semibold text-gray-900 truncate">{user.email}</p>
                      </div>
                      <Link
                        href="/dashboard"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-brand-600"
                      >
                        <User size={15} /> Mon tableau de bord
                      </Link>
                      <Link
                        href="/settings"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-brand-600"
                      >
                        <Settings size={15} /> Paramètres
                      </Link>
                      <hr className="my-1 border-gray-100" />
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-2.5 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                      >
                        <LogOut size={15} /> Se déconnecter
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login">
                  <Button variant="ghost" size="sm" className="text-gray-700 hover:text-brand-600">
                    Se connecter
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm" className="bg-brand-600 hover:bg-brand-700 text-white">
                    S&apos;inscrire
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Subject strip */}
      <div className="border-t border-gray-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide">
            {SUBJECTS.map((s) => (
              <Link
                key={s.label}
                href={s.href}
                className="shrink-0 px-4 py-2.5 text-sm font-medium text-gray-600 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors whitespace-nowrap"
              >
                {s.label}
              </Link>
            ))}
            <Link
              href="/courses"
              className="shrink-0 px-4 py-2.5 text-sm font-medium text-brand-600 hover:bg-brand-50 rounded-lg transition-colors whitespace-nowrap"
            >
              Tous les cours →
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
