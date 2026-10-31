"use client";

import React from "react";

export interface AuthContextProps {
  children: React.ReactNode;
}

/**
 * Better Auth uses reactive stores and cookies directly, so a heavy
 * wrapping provider is no longer strictly required. This wrapper
 * preserves compatibility with the application tree.
 */
export default function AuthContext({ children }: AuthContextProps) {
  return <>{children}</>;
}
