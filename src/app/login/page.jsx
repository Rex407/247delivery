"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ROLE_HOME } from "@/lib/constants";

export default function LoginPage({ searchParams }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();
  const returnToCart = searchParams?.next === "/cart";

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(email, password);
      router.push(
        user.role === "customer" && returnToCart
          ? "/cart"
          : ROLE_HOME[user.role] || "/"
      );
    } catch (err) {
      setError(err.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 px-6">
      <div className="w-full max-w-sm">
        <h1 className="text-3xl font-bold mb-6">Welcome back</h1>
        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            className="border border-neutral-300 rounded-lg p-3 w-full focus:outline-none focus:ring-2 focus:ring-black"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            className="border border-neutral-300 rounded-lg p-3 w-full focus:outline-none focus:ring-2 focus:ring-black"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            disabled={loading}
            className="bg-black text-white w-full py-3 rounded-lg font-medium hover:bg-neutral-800 disabled:opacity-50"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="text-sm text-neutral-500 mt-4">
          No account?{" "}
          <Link
            href={returnToCart ? "/register?next=%2Fcart" : "/register"}
            className="text-black font-medium underline"
          >
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
