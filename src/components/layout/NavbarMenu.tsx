"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

interface NavbarUser {
  name?: string | null;
  email?: string | null;
}

interface NavbarMenuProps {
  user: NavbarUser | null;
  mobileNavLinks: ReactNode;
}

export function NavbarMenu({ user, mobileNavLinks }: NavbarMenuProps) {
  const pathname = usePathname();
  const desktopMenuRef = useRef<HTMLDivElement | null>(null);
  const mobileToggleRef = useRef<HTMLButtonElement | null>(null);
  const mobileDrawerRef = useRef<HTMLDivElement | null>(null);
  const [mobileOpenForPath, setMobileOpenForPath] = useState<string | null>(
    null,
  );
  const [userMenuOpenForPath, setUserMenuOpenForPath] = useState<string | null>(
    null,
  );

  const mobileOpen = mobileOpenForPath === pathname;
  const userMenuOpen = userMenuOpenForPath === pathname;

  useEffect(() => {
    if (!mobileOpen && !userMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpenForPath(null);
        setUserMenuOpenForPath(null);
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        userMenuOpen &&
        desktopMenuRef.current &&
        !desktopMenuRef.current.contains(target)
      ) {
        setUserMenuOpenForPath(null);
      }
      if (
        mobileOpen &&
        mobileDrawerRef.current &&
        !mobileDrawerRef.current.contains(target) &&
        mobileToggleRef.current &&
        !mobileToggleRef.current.contains(target)
      ) {
        setMobileOpenForPath(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [mobileOpen, userMenuOpen]);

  const toggleMobile = () => {
    setMobileOpenForPath((prev) => (prev === pathname ? null : pathname));
    setUserMenuOpenForPath(null);
  };

  const toggleUserMenu = () => {
    setUserMenuOpenForPath((prev) => (prev === pathname ? null : pathname));
  };

  const closeMenus = () => {
    setMobileOpenForPath(null);
    setUserMenuOpenForPath(null);
  };

  return (
    <>
      {/* Desktop Auth / User Menu */}
      <div className="relative hidden items-center gap-2 md:flex">
        {user ? (
          <div ref={desktopMenuRef} className="relative">
            <button
              type="button"
              onClick={toggleUserMenu}
              aria-expanded={userMenuOpen}
              aria-haspopup="menu"
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-emerald-500 hover:bg-emerald-50/50 hover:text-emerald-700"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-xs font-semibold text-white">
                {(user.name?.[0] || user.email?.[0] || "U").toUpperCase()}
              </span>
              <span className="max-w-[120px] truncate">
                {user.name || user.email || "Account"}
              </span>
              <svg
                className={`h-4 w-4 transition-transform ${
                  userMenuOpen ? "rotate-180" : ""
                }`}
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            {userMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 z-50 mt-2 w-48 rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg"
              >
                {user.email && (
                  <div className="border-b border-slate-100 px-3.5 py-2">
                    <p className="truncate text-xs font-medium text-slate-900">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {user.email}
                    </p>
                  </div>
                )}
                <Link
                  href="/profile"
                  onClick={closeMenus}
                  role="menuitem"
                  className="block px-3.5 py-2 text-sm text-slate-700 transition hover:bg-slate-50 hover:text-emerald-700"
                >
                  Profile & Addresses
                </Link>
                <Link
                  href="/orders"
                  onClick={closeMenus}
                  role="menuitem"
                  className="block px-3.5 py-2 text-sm text-slate-700 transition hover:bg-slate-50 hover:text-emerald-700"
                >
                  My Orders
                </Link>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="block w-full px-3.5 py-2 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            <Link
              href="/login"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-emerald-700"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-sm font-medium text-white shadow-xs transition hover:bg-emerald-700"
            >
              Register
            </Link>
          </>
        )}
      </div>

      {/* Mobile Hamburger Toggle */}
      <button
        ref={mobileToggleRef}
        type="button"
        onClick={toggleMobile}
        aria-expanded={mobileOpen}
        aria-controls="mobile-navigation-drawer"
        aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
        className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 transition hover:bg-slate-100 md:hidden"
      >
        {mobileOpen ? (
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        ) : (
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        )}
      </button>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          ref={mobileDrawerRef}
          id="mobile-navigation-drawer"
          className="absolute inset-x-0 top-full z-40 border-b border-slate-200 bg-white px-4 py-4 shadow-md md:hidden"
        >
          <div onClick={closeMenus} className="flex flex-col gap-1">
            {mobileNavLinks}
          </div>

          <div className="mt-4 border-t border-slate-100 pt-4">
            {user ? (
              <div className="flex flex-col gap-2">
                <div className="px-2 py-1">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {user.name || "Account"}
                  </p>
                  {user.email && (
                    <p className="truncate text-xs text-slate-500">
                      {user.email}
                    </p>
                  )}
                </div>
                <Link
                  href="/profile"
                  onClick={closeMenus}
                  className="rounded-lg px-2 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Profile & Addresses
                </Link>
                <Link
                  href="/orders"
                  onClick={closeMenus}
                  className="rounded-lg px-2 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  My Orders
                </Link>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="rounded-lg px-2 py-2 text-left text-sm font-medium text-rose-600 hover:bg-rose-50"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2 sm:flex-row">
                <Link
                  href="/login"
                  onClick={closeMenus}
                  className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-center text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  onClick={closeMenus}
                  className="flex-1 rounded-lg bg-emerald-600 px-4 py-2 text-center text-sm font-medium text-white hover:bg-emerald-700"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
