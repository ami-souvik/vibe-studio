"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, User, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/core";
import { Label } from "@/components/ui/label";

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
            Reset password
          </h2>
          <p className="mb-8 text-xs font-bold uppercase tracking-[0.15em] text-[#5C6080]">
            Enter your username to receive a code
          </p>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="username"
                  type="text"
                  placeholder="e.g. johndoe"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="pl-9"
                  required
                  autoComplete="username"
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
              {isLoading ? "Sending..." : "Send reset code"}
            </button>
          </form>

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
