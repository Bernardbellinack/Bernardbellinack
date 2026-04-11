"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store";
import { fetchCurrentUser, logout } from "@/store/authSlice";
import { UserRole } from "@/types";
import Cookies from "js-cookie";

export function useAuth() {
  const dispatch = useAppDispatch();
  const { user, isAuthenticated, isLoading, error } = useAppSelector((s) => s.auth);

  useEffect(() => {
    const token = Cookies.get("access_token");
    if (token && !isAuthenticated) {
      dispatch(fetchCurrentUser());
    }
  }, [dispatch, isAuthenticated]);

  const signOut = () => dispatch(logout());

  return { user, isAuthenticated, isLoading, error, signOut };
}

export function useRequireAuth(allowedRoles?: UserRole[]) {
  const router = useRouter();
  const { user, isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.replace("/login");
      } else if (allowedRoles && user && !allowedRoles.includes(user.role)) {
        router.replace("/dashboard");
      }
    }
  }, [isAuthenticated, isLoading, user, allowedRoles, router]);

  return { user, isLoading };
}
