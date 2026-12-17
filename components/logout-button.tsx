"use client";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton({
  className,
  label = "Sign out",
  teacherSession = false,
  onError,
}: {
  className?: string;
  label?: string;
  teacherSession?: boolean;
  onError?: (message: string) => void;
}) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const logout = async () => {
    if (isLoading) return;
    setIsLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      if (teacherSession) {
        const { error } = await supabase.rpc("revoke_teacher_session");
        if (error) throw error;
      }
      const { error } = await supabase.auth.signOut({ scope: "local" });
      if (error) throw error;
      router.push("/home");
      router.refresh();
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to sign out. Please try again.";
      setError(message);
      onError?.(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        onClick={logout}
        disabled={isLoading}
        className={className}
      >
        {isLoading ? "Signing out…" : label}
      </Button>
      {error && !onError && (
        <p className="text-sm text-red-500" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
