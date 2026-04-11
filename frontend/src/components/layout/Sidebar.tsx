"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, BookOpen, BarChart2, Users, PlusCircle,
  GraduationCap, Settings, ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  roles?: string[];
}

const navItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/courses", label: "Explore Courses", icon: BookOpen },
  { href: "/dashboard/progress", label: "My Progress", icon: BarChart2 },
  { href: "/teacher", label: "My Courses", icon: GraduationCap, roles: ["teacher", "admin"] },
  { href: "/teacher/create", label: "Create Course", icon: PlusCircle, roles: ["teacher", "admin"] },
  { href: "/admin", label: "Admin Panel", icon: ShieldCheck, roles: ["admin"] },
  { href: "/admin/users", label: "Manage Users", icon: Users, roles: ["admin"] },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();

  const filtered = navItems.filter(
    (item) => !item.roles || (user && item.roles.includes(user.role))
  );

  return (
    <aside className="w-64 min-h-screen bg-white border-r border-gray-200 pt-6 px-3">
      <nav className="space-y-1">
        {filtered.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-brand-50 text-brand-700"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              )}
            >
              <Icon size={18} className={isActive ? "text-brand-600" : "text-gray-400"} />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
