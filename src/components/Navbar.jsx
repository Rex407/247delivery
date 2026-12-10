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
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
        <Link href="/" className="shrink-0 text-lg font-bold tracking-tight sm:text-xl">
          247Delivery<span className="text-brand">.</span>
        </Link>

        <nav className="flex items-center gap-3 text-xs font-medium sm:gap-6 sm:text-sm">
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
              className="rounded-full bg-black px-3 py-1.5 text-white hover:bg-neutral-800 sm:px-4 sm:py-2"
            >
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
