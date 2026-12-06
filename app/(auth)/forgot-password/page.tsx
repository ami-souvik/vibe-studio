"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, User, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { AuthShell, Button, Field, Input, ShopifyBagIcon } from "@polaris-frame/ui";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [username, setUsername] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to send reset code");
        return;
      }

      toast.success("Reset code sent — check your email");
      router.push(`/reset-password?username=${encodeURIComponent(username)}`);
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      brand={
        <>
          <ShopifyBagIcon size={22} />
          <span>Atelier</span>
        </>
      }
      title="Reset password"
      subtitle="Enter your username to receive a verification code"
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
      <form className="flex flex-col gap-3.5" onSubmit={handleSubmit}>
        <Field label="Username" htmlFor="username">
          <Input
            id="username"
            type="text"
            prefix={<User className="h-3.5 w-3.5" />}
            placeholder="e.g. johndoe"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            autoComplete="username"
            disabled={isLoading}
          />
        </Field>

        <Button type="submit" variant="primary" disabled={isLoading} className="mt-1 h-9 w-full">
          {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
          {isLoading ? "Sending..." : "Send reset code"}
        </Button>
      </form>
    </AuthShell>
  );
}
