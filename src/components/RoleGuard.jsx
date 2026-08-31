"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ROLE_HOME } from "@/lib/constants";

// Wrap a dashboard page's content with this to restrict it to specific roles.
// Redirects unauthenticated users to /login, and wrong-role users to their own home.
export default function RoleGuard({ roles, children }) {
  const { user, ready } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (!roles.includes(user.role)) {
      router.replace(ROLE_HOME[user.role] || "/");
    }
  }, [ready, user, roles, router]);

  if (!ready || !user || !roles.includes(user.role)) return null;

  return children;
}
