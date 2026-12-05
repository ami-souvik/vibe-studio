"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Loader2, Lock, User } from "lucide-react";
import { Button, Field, Input } from "@polaris-frame/ui";
import { signIn } from "@/lib/auth/auth-client";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  const [isLoading, setIsLoading] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await signIn.username({
        username: username.trim(),
        password,
      });

      if (res?.error) {
        toast.error(res.error.message || "Invalid credentials. Please try again.");
      } else {
        toast.success("Login successful");
        router.push(callbackUrl);
        router.refresh();
      }
    } catch (error) {
      console.error("Login error", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form className="flex flex-col gap-3.5" onSubmit={handleSubmit}>
      <Field label="Username" htmlFor="username">
        <Input
          id="username"
          type="text"
          prefix={<User className="h-3.5 w-3.5" />}
          placeholder="e.g. admin or ops_user"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          autoComplete="username"
          disabled={isLoading}
        />
      </Field>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="password" className="text-[13px] font-medium text-[#101010]">
            Password
          </label>
          <Link
            href="/forgot-password"
            className="text-xs font-medium text-[#005bd3] hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <Input
          id="password"
          type="password"
          prefix={<Lock className="h-3.5 w-3.5" />}
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
          disabled={isLoading}
        />
      </div>

      <Button type="submit" variant="primary" disabled={isLoading} className="mt-1 h-9 w-full">
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
        {isLoading ? "Signing in..." : "Sign in"}
      </Button>
    </form>
  );
}
