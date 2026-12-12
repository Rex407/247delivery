"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ROLE_HOME } from "@/lib/constants";

export default function RegisterPage({ searchParams }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "customer",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();
  const returnToCart = searchParams?.next === "/cart";

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await register(form);
      router.push(
        user.role === "customer" && returnToCart
          ? "/cart"
          : ROLE_HOME[user.role] || "/"
      );
    } catch (err) {
      setError(err.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 px-6">
      <div className="w-full max-w-sm">
        <h1 className="text-3xl font-bold mb-6">Create account</h1>
        <form onSubmit={handleRegister} className="space-y-4">
          <input
            type="text"
            placeholder="Name"
            className="border border-neutral-300 rounded-lg p-3 w-full focus:outline-none focus:ring-2 focus:ring-black"
            value={form.name}
            onChange={update("name")}
            required
          />
          <input
            type="email"
            placeholder="Email"
            className="border border-neutral-300 rounded-lg p-3 w-full focus:outline-none focus:ring-2 focus:ring-black"
            value={form.email}
            onChange={update("email")}
            required
          />
          <input
            type="tel"
            placeholder="Phone"
            className="border border-neutral-300 rounded-lg p-3 w-full focus:outline-none focus:ring-2 focus:ring-black"
            value={form.phone}
            onChange={update("phone")}
          />
          <input
            type="password"
            placeholder="Password"
            className="border border-neutral-300 rounded-lg p-3 w-full focus:outline-none focus:ring-2 focus:ring-black"
            value={form.password}
            onChange={update("password")}
            required
          />
          <select
            className="border border-neutral-300 rounded-lg p-3 w-full"
            value={form.role}
            onChange={update("role")}
          >
            <option value="customer">Customer</option>
            <option value="vendor">Vendor</option>
            <option value="rider">Rider</option>
          </select>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            disabled={loading}
            className="bg-black text-white w-full py-3 rounded-lg font-medium hover:bg-neutral-800 disabled:opacity-50"
          >
            {loading ? "Creating account…" : "Register"}
          </button>
        </form>
        <p className="text-sm text-neutral-500 mt-4">
          Already have an account?{" "}
          <Link
            href={returnToCart ? "/login?next=%2Fcart" : "/login"}
            className="text-black font-medium underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
