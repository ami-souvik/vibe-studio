"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { AuthShell, ShopifyBagIcon } from "@polaris-frame/ui";
import { useSession } from "@/lib/auth/auth-client";
import LoginForm from "@/components/login/LoginForm";

const LoginPage: React.FC = () => {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session) {
      router.push("/");
    }
  }, [session, router]);

  if (isPending) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#0a0a0a]">
        <Loader2 className="h-6 w-6 animate-spin text-white" />
      </div>
    );
  }

  return (
    <AuthShell
      brand={
        <>
          <ShopifyBagIcon size={22} />
          <span>Atelier</span>
        </>
      }
      headerAction={
        <Link href="/" className="text-[#616161] no-underline hover:text-[#101010]">
          Workspace ↗
        </Link>
      }
      title="Welcome back"
      subtitle="Sign in to your studio"
      footer={
        <>
          <span>Protected by Better Auth</span>
          <Link href="/forgot-password" className="text-[#101010] underline">
            Reset password
          </Link>
        </>
      }
    >
      <div className="space-y-4">
        <LoginForm />
        <p className="m-0 text-center text-[11px] text-[#616161]">
          By signing in, you agree to our{" "}
          <a href="#" className="text-[#101010] underline">
            Terms of Service
          </a>{" "}
          and{" "}
          <a href="#" className="text-[#101010] underline">
            Privacy Policy
          </a>
          .
        </p>
      </div>
    </AuthShell>
  );
};

export default LoginPage;
