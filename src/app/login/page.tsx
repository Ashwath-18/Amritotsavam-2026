"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ArrowRight, Lock, Mail, Sparkles } from "lucide-react";
import { FEST_NAME, FEST_TAGLINE } from "@/lib/constants";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [isLocalhost, setIsLocalhost] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsLocalhost(
        window.location.hostname === "localhost" ||
          window.location.hostname === "127.0.0.1"
      );
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Please enter your email ID and password.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        toast.error(data.message || "Login failed.");
        return;
      }

      toast.success(`Welcome back, ${data.data.name}!`);
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-[#f7f8fa] p-3 sm:p-6">
      <div className="w-full max-w-4xl bg-white rounded-2xl sm:rounded-3xl shadow-xl border border-slate-200/80 overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Cultural Fest Brand Panel */}
        <div className="md:col-span-5 bg-gradient-to-br from-brand-800 via-brand-700 to-rose-700 text-white p-5 sm:p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-20 -left-16 w-56 h-56 rounded-full bg-amber-300/15 blur-2xl" />

          <div className="relative z-10">
            <div className="hidden md:inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm px-3 py-1.5 rounded-full text-xs font-medium mb-6">
              <Sparkles className="w-3.5 h-3.5 text-amber-200" />
              Official Fest Portal
            </div>

            <div className="flex items-center gap-3.5 md:block md:mb-5">
              <div className="bg-[#ffebc0] rounded-2xl p-1.5 md:p-2 shadow-lg w-fit border border-amber-200/60 md:mb-4 flex-shrink-0">
                <Image
                  src="/logo-full.jpg"
                  alt="Amritotsavam 2026 — The Festival of Culture, Talent & Togetherness"
                  width={180}
                  height={180}
                  className="w-[72px] h-[72px] md:w-[180px] md:h-[180px] rounded-xl object-contain"
                  priority
                />
              </div>
              <div className="min-w-0">
                <div className="md:hidden inline-flex items-center gap-1.5 bg-white/15 px-2.5 py-0.5 rounded-full text-[10px] font-medium mb-1.5">
                  <Sparkles className="w-3 h-3 text-amber-200" />
                  Official Fest Portal
                </div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                  {FEST_NAME}
                </h1>
                <p className="text-xs text-rose-100 mt-0.5">
                  The Festival of Culture, Talent &amp; Togetherness
                </p>
              </div>
            </div>

            <p className="hidden md:block text-sm text-rose-50/90 leading-relaxed">
              {FEST_TAGLINE}. Sign in to explore cultural events, receive live
              announcements, register solo or with your team, and track your
              participation.
            </p>
          </div>

          <div className="hidden md:block relative z-10 mt-8 pt-6 border-t border-white/15 text-xs text-rose-100 space-y-1.5">
            <p className="font-semibold text-white">Portal Access</p>
            <p>• Students: Browse events, register &amp; view profile pass</p>
            <p>• Admins: Publish events, live updates &amp; export Excel</p>
          </div>
        </div>

        {/* Right Sign-in Form */}
        <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          <div className="mb-7">
            <h2 className="text-2xl font-bold text-slate-900">Sign in</h2>
            <p className="text-sm text-slate-500 mt-1">
              Enter your email ID and password to continue to {FEST_NAME}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Email ID
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="cb.en.u4csexxxxx@cb.students.amrita.edu"
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold rounded-xl shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in to Portal"}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {isLocalhost && (
            <div className="mt-5 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
              <p className="font-semibold text-slate-800 mb-2">
                Local Dev Quick Accounts:
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo("student@cb.students.amrita.edu", "Student@2026")}
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-brand-300 hover:text-brand-700 font-medium transition"
                >
                  Fill Student Demo
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo("admin@amritotsavam.edu", "Admin@2026")}
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-brand-300 hover:text-brand-700 font-medium transition"
                >
                  Fill Admin Demo
                </button>
              </div>
            </div>
          )}

          <p className="mt-6 text-center text-sm text-slate-500">
            New student participating this year?{" "}
            <Link
              href="/signup"
              className="font-semibold text-brand-700 hover:text-brand-800"
            >
              Create Student Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
