"use client";

import React, { useEffect } from "react";
import { signOut } from "@/lib/auth/auth-client";
import { useRouter } from "next/navigation";

const LogoutPage: React.FC = () => {
  const router = useRouter();

  useEffect(() => {
    signOut().then(() => {
      router.push("/login");
    });
  }, [router]);

  return null;
};

export default LogoutPage;
