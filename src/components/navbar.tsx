
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  BarChart3,
  BookOpen,
  GraduationCap,
  LogOut,
  Menu,
  Moon,
  PenTool,
  Sparkles,
  Sun,
  User as UserIcon,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppContext } from "@/components/providers";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

const SHOW_DEMO_ACCOUNTS = process.env.NODE_ENV === "development";

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5 whitespace-nowrap">
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-teal-500 text-white shadow-sm shadow-indigo-600/25 transition-transform duration-200 group-hover:scale-105">
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
        >
          <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H11v16H6.5A2.5 2.5 0 0 1 4 17.5v-11Z" />
          <path d="M13 4h4.5A2.5 2.5 0 0 1 20 6.5V11h-7V4Z" />
          <path d="m14.5 16 1.8 1.8L20 14" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>

      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
            QualCraft<span className="text-indigo-600 dark:text-indigo-400"> AI</span>
          </span>
          <span className="text-[10px] font-medium tracking-wide text-slate-500 dark:text-slate-400">
            UK Course Builder
          </span>
        </span>
      )}
    </Link>
  );
}

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <button
        type="button"
        aria-label="Toggle theme"
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900"
      >
        <Sun className="h-4 w-4" />
      </button>
    );
  }

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
    >
      {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const { user, setUser, viewMode, setViewMode, logout } = useAppContext();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState<"login" | "register">("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const [role, setRole] = useState<"tutor" | "learner">("learner");
  const [code, setCode] = useState("");

  const [org, setOrg] = useState("QualCraft UK College");
  const [authError, setAuthError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const navItems = [
    { href: "/", label: "Course Hub", icon: BookOpen },
    { href: "/create", label: "AI Builder", icon: Sparkles },
    { href: "/progress", label: "Progress", icon: BarChart3 },
  ];

  // Learners cannot activate tutor mode from the interface.
  function changeViewMode(mode: "tutor" | "learner") {
    if (mode === "tutor" && user?.role !== "tutor") {
      setViewMode("learner");
      return;
    }

    setViewMode(mode);
  }

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");

    if (authTab === "register" && !/^[A-Z0-9]{6}$/.test(code)) {
      setAuthError("Please enter a valid 6-character invitation code.");
      return;
    }

    setSubmitting(true);

    try {
      const endpoint =
        authTab === "login"
          ? "/api/auth/login"
          : "/api/auth/register";

      const payload =
        authTab === "login"
          ? { email, password }
          : {
              name,
              email,
              password,
              role,
              code,
              organisation: org,
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setAuthError(data.error || "Authentication failed.");
        return;
      }

      setUser(data.user);
      setViewMode(data.user.role);
      setAuthOpen(false);

      setPassword("");
      setCode("");
    } catch {
      setAuthError("Network error — please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <BrandLogo />

            <nav
              className="hidden items-center gap-1 md:flex"
              aria-label="Primary navigation"
            >
              {navItems.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            {user?.role === "tutor" && (
              <div
                className="hidden items-center rounded-xl border border-slate-200 bg-slate-100/80 p-0.5 sm:flex dark:border-slate-700 dark:bg-slate-900"
                role="group"
                aria-label="Perspective switcher"
              >
                <button
                  type="button"
                  onClick={() => changeViewMode("tutor")}
                  className={cn(
                    "flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all",
                    viewMode === "tutor"
                      ? "bg-white text-indigo-700 shadow-xs dark:bg-slate-800 dark:text-indigo-300"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                  )}
                >
                  <PenTool className="h-3.5 w-3.5" />
                  Tutor
                </button>

                <button
                  type="button"
                  onClick={() => changeViewMode("learner")}
                  className={cn(
                    "flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all",
                    viewMode === "learner"
                      ? "bg-white text-emerald-700 shadow-xs dark:bg-slate-800 dark:text-emerald-300"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                  )}
                >
                  <GraduationCap className="h-3.5 w-3.5" />
                  Learner
                </button>
              </div>
            )}

            <ThemeToggle />

            {user ? (
              <div className="hidden items-center gap-2 sm:flex">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                  <UserIcon className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span className="max-w-[110px] truncate">{user.name}</span>
                </span>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => void logout()}
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="hidden whitespace-nowrap sm:inline-flex"
                onClick={() => setAuthOpen(true)}
              >
                Sign in
              </Button>
            )}

            <Button asChild size="sm" className="hidden whitespace-nowrap lg:inline-flex">
              <Link href="/create">
                <Sparkles className="h-3.5 w-3.5" />
                New Lesson
              </Link>
            </Button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle mobile menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 md:hidden dark:border-slate-700 dark:text-slate-300"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden dark:border-slate-800 dark:bg-slate-950">
            <div className="flex flex-col gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              {user?.role === "tutor" && (
                <div className="flex rounded-lg bg-slate-100 p-0.5 dark:bg-slate-900">
                  <button
                    type="button"
                    onClick={() => changeViewMode("tutor")}
                    className={cn(
                      "rounded-md px-2.5 py-1 text-xs font-semibold",
                      viewMode === "tutor"
                        ? "bg-white text-indigo-700 shadow-xs dark:bg-slate-800 dark:text-indigo-300"
                        : "text-slate-500"
                    )}
                  >
                    Tutor
                  </button>

                  <button
                    type="button"
                    onClick={() => changeViewMode("learner")}
                    className={cn(
                      "rounded-md px-2.5 py-1 text-xs font-semibold",
                      viewMode === "learner"
                        ? "bg-white text-emerald-700 shadow-xs dark:bg-slate-800 dark:text-emerald-300"
                        : "text-slate-500"
                    )}
                  >
                    Learner
                  </button>
                </div>
              )}

              {user ? (
                <Button variant="outline" size="sm" onClick={() => void logout()}>
                  Sign out
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setMobileOpen(false);
                    setAuthOpen(true);
                  }}
                >
                  Sign in
                </Button>
              )}
            </div>
          </div>
        )}
      </header>

      <Dialog open={authOpen} onOpenChange={setAuthOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {authTab === "login"
                ? "Sign in to QualCraft AI"
                : "Create your account"}
            </DialogTitle>

            <DialogDescription>
              Optional — guest progress is already saved automatically, or sign in to sync across
              tutor and learner profiles.
            </DialogDescription>
          </DialogHeader>

          <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => {
                setAuthTab("login");
                setAuthError("");
              }}
              className={cn(
                "cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition-colors",
                authTab === "login"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white"
                  : "text-slate-600 dark:text-slate-400"
              )}
            >
              Sign In
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthTab("register");
                setAuthError("");
              }}
              className={cn(
                "cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition-colors",
                authTab === "register"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white"
                  : "text-slate-600 dark:text-slate-400"
              )}
            >
              Register
            </button>
          </div>

          {authTab === "login" && SHOW_DEMO_ACCOUNTS && (
            <div className="mb-4 rounded-xl border border-indigo-200/70 bg-indigo-50/70 p-3 dark:border-indigo-900 dark:bg-indigo-950/40">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                Quick-fill UK Demo Accounts
              </p>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEmail("tutor@qualcraft.ac.uk");
                    setPassword("TutorPass123!");
                  }}
                  className="cursor-pointer rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-300"
                >
                  Tutor (Dr. Hughes)
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEmail("learner@qualcraft.ac.uk");
                    setPassword("LearnerPass123!");
                  }}
                  className="cursor-pointer rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-300"
                >
                  Learner (Callum Patel)
                </button>
              </div>
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-3.5">
            {authTab === "register" && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Full Name
                  </label>

                  <Input
                    required
                    minLength={2}
                    maxLength={80}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Sarah Jenkins"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Role
                    </label>

                    <select
                      value={role}
                      onChange={(e) => {
                        setRole(e.target.value as "tutor" | "learner");
                        setCode("");
                        setAuthError("");
                      }}
                      className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                    >
                      <option value="learner">Learner</option>
                      <option value="tutor">Tutor / Developer</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Organisation
                    </label>

                    <Input
                      value={org}
                      maxLength={100}
                      onChange={(e) => setOrg(e.target.value)}
                      placeholder="UK College / Provider"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {role === "tutor"
                      ? "Tutor Invitation Code"
                      : "Learner Invitation Code"}
                  </label>

                  <Input
                    required
                    type="text"
                    value={code}
                    onChange={(e) =>
                      setCode(
                        e.target.value
                          .toUpperCase()
                          .replace(/[^A-Z0-9]/g, "")
                          .slice(0, 6)
                      )
                    }
                    placeholder="Enter your 6-character code"
                    maxLength={6}
                    minLength={6}
                    autoComplete="off"
                    spellCheck={false}
                    className="font-mono tracking-[0.2em] uppercase"
                  />

                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    Enter the invitation code provided for your selected account type.
                  </p>
                </div>
              </>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Email Address
              </label>

              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@college.ac.uk"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Password
              </label>

              <Input
                type="password"
                required
                minLength={authTab === "register" ? 8 : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            {authError && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                {authError}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting
                ? "Please wait..."
                : authTab === "login"
                  ? "Sign In"
                  : "Create Account"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
