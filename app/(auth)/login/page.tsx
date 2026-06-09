"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import LoginForm from "@/components/login/LoginForm";

const LoginPage: React.FC = () => {
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") {
      router.push("/");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#000]">
        <Loader2 className="h-6 w-6 animate-spin text-[#F05722]" />
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#000] p-4 md:p-8">
      {/* Ambient glow */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] opacity-20 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at 50% 0%, rgba(240,87,34,0.6) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 w-full max-w-sm space-y-8">
        {/* Logo */}
        <Link href="/" className="flex items-center justify-center gap-2">
          <span className="text-white font-black text-xl tracking-tight uppercase">Atelier</span>
          <span className="w-1.5 h-1.5 rounded-sm bg-[#F05722]" />
        </Link>

        {/* Card */}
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
            Welcome back
          </h2>
          <p className="mb-8 text-xs font-bold uppercase tracking-[0.15em] text-[#5C6080]">
            Sign in to your studio
          </p>

          <div className="space-y-4">
            <LoginForm />
            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-[rgba(255,255,255,0.08)]" />
              </div>
              <div className="relative flex justify-center">
                <span
                  className="px-3 text-[9px] font-black uppercase tracking-[0.25em]"
                  style={{ background: "#0d0d0d", color: "rgba(255,255,255,0.2)" }}
                >
                  Secure Authentication
                </span>
              </div>
            </div>

            <p className="text-center text-[10px] text-[#5C6080]">
              By signing in, you agree to our{" "}
              <a href="#" className="underline hover:text-[#F05722] transition-colors">
                Terms of Service
              </a>{" "}
              and{" "}
              <a href="#" className="underline hover:text-[#F05722] transition-colors">
                Privacy Policy
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
