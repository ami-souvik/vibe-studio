"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Lock, Hash, ArrowLeft, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/core";
import { Label } from "@/components/ui/label";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const usernameFromQuery = searchParams.get("username") || "";

  const [isLoading, setIsLoading] = useState(false);
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: usernameFromQuery, code, newPassword }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to reset password");
        return;
      }

      toast.success("Password reset successfully — please sign in");
      router.push("/login");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="space-y-2">
        <Label htmlFor="code">Verification code</Label>
        <div className="relative">
          <Hash className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            id="code"
            type="text"
            placeholder="Enter code from email"
            value={code}
            onChange={(e) => setCode(e.target.value.trim())}
            className="pl-9"
            required
            autoComplete="one-time-code"
            disabled={isLoading}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="newPassword">New password</Label>
        <div className="relative">
          <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            id="newPassword"
            type={showPassword ? "text" : "password"}
            placeholder="Min. 8 characters"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="pl-9 pr-9"
            required
            autoComplete="new-password"
            disabled={isLoading}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-3 top-2.5 text-muted-foreground hover:text-[#F0F2FA] transition-colors"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirmPassword">Confirm password</Label>
        <div className="relative">
          <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            id="confirmPassword"
            type={showPassword ? "text" : "password"}
            placeholder="Re-enter new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="pl-9"
            required
            autoComplete="new-password"
            disabled={isLoading}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-[#F05722] text-white text-sm font-black uppercase tracking-[0.15em] transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
        {isLoading ? "Resetting..." : "Reset password"}
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#000] p-4 md:p-8">
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] opacity-20 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at 50% 0%, rgba(240,87,34,0.6) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 w-full max-w-sm space-y-8">
        <Link href="/" className="flex items-center justify-center gap-2">
          <span className="text-white font-black text-xl tracking-tight uppercase">Atelier</span>
          <span className="w-1.5 h-1.5 rounded-sm bg-[#F05722]" />
        </Link>

        <div
          className="w-full border p-8"
          style={{ background: "#0d0d0d", borderColor: "rgba(255,255,255,0.1)" }}
        >
          <div
            className="h-px w-full mb-8"
            style={{
              background: "linear-gradient(to right, transparent, #F05722, transparent)",
              opacity: 0.6,
            }}
          />

          <h2 className="mb-1 text-2xl font-black tracking-[-0.02em] text-[#F0F2FA]">
            New password
          </h2>
          <p className="mb-8 text-xs font-bold uppercase tracking-[0.15em] text-[#5C6080]">
            Enter the code from your email
          </p>

          <Suspense fallback={null}>
            <ResetPasswordForm />
          </Suspense>

          <Link
            href="/login"
            className="mt-6 flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#5C6080] hover:text-[#F05722] transition-colors"
          >
            <ArrowLeft className="h-3 w-3" />
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
