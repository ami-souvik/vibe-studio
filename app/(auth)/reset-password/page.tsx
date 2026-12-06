"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Lock, Hash, ArrowLeft, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { AuthShell, Button, Field, Input, ShopifyBagIcon } from "@polaris-frame/ui";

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
    <form className="flex flex-col gap-3.5" onSubmit={handleSubmit}>
      <Field label="Verification code" htmlFor="code">
        <Input
          id="code"
          type="text"
          prefix={<Hash className="h-3.5 w-3.5" />}
          placeholder="Enter code from email"
          value={code}
          onChange={(e) => setCode(e.target.value.trim())}
          required
          autoComplete="one-time-code"
          disabled={isLoading}
        />
      </Field>

      <Field label="New password" htmlFor="newPassword">
        <Input
          id="newPassword"
          type={showPassword ? "text" : "password"}
          prefix={<Lock className="h-3.5 w-3.5" />}
          suffix={
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="cursor-pointer border-0 bg-transparent p-0 text-[#616161] hover:text-[#101010]"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
          }
          placeholder="Min. 8 characters"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          required
          autoComplete="new-password"
          disabled={isLoading}
        />
      </Field>

      <Field label="Confirm password" htmlFor="confirmPassword">
        <Input
          id="confirmPassword"
          type={showPassword ? "text" : "password"}
          prefix={<Lock className="h-3.5 w-3.5" />}
          placeholder="Re-enter new password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          autoComplete="new-password"
          disabled={isLoading}
        />
      </Field>

      <Button type="submit" variant="primary" disabled={isLoading} className="mt-1 h-9 w-full">
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
        {isLoading ? "Resetting..." : "Reset password"}
      </Button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthShell
      brand={
        <>
          <ShopifyBagIcon size={22} />
          <span>Atelier</span>
        </>
      }
      title="New password"
      subtitle="Enter the code from your email"
      footer={
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#101010] no-underline hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to sign in
        </Link>
      }
    >
      <Suspense fallback={null}>
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
