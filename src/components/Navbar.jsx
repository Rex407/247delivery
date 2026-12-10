"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiShoppingCart, FiUser } from "react-icons/fi";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { items } = useCart();
  const router = useRouter();

  return (
    <header className="sticky top-0 z-10 bg-white border-b border-neutral-200">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-4">
        <Link href="/" className="text-xl font-bold tracking-tight">
          delivery<span className="text-brand">.</span>
        </Link>

        <nav className="flex items-center gap-6 text-sm font-medium">
          {(!user || user.role === "customer") && (
            <>
              <Link href="/" className="hover:text-brand">
                Browse
              </Link>
              <Link href="/orders" className="hover:text-brand">
                Orders
              </Link>
              <Link href="/cart" className="relative hover:text-brand">
                <FiShoppingCart size={20} />
                {items.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-brand text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                    {items.length}
                  </span>
                )}
              </Link>
            </>
          )}

          {user?.role === "vendor" && (
            <Link href="/vendor" className="hover:text-brand">
              Vendor dashboard
            </Link>
          )}

          {user?.role === "rider" && (
            <Link href="/rider" className="hover:text-brand">
              Rider dashboard
            </Link>
          )}

          {user?.role === "admin" && (
            <Link href="/admin" className="hover:text-brand">
              Admin dashboard
            </Link>
          )}

          {user ? (
            <button
              onClick={() => {
                logout();
                router.push("/");
              }}
              className="flex items-center gap-2 text-neutral-600 hover:text-black"
            >
              <FiUser size={18} />
              {user.name.split(" ")[0]}
            </button>
          ) : (
            <Link
              href="/login"
              className="bg-black text-white px-4 py-2 rounded-full hover:bg-neutral-800"
            >
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
