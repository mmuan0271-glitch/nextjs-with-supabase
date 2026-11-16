"use client";

import { cn } from "@/lib/utils";
import { IS_MAIN_APP_TERMS_DEMO, SAMPLE_EMAIL } from "@/lib/main-app-demo";
import { SupabaseForgotPasswordForm } from "./connect/supabase-forgot-password-form";
import { useMainAppDemo } from "@/components/connect/main-app-demo";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useState } from "react";

export function ForgotPasswordForm(props: React.ComponentPropsWithoutRef<"div">) {
  return IS_MAIN_APP_TERMS_DEMO ? <DemoForgotPasswordForm {...props} /> : <SupabaseForgotPasswordForm {...props} />;
}

function DemoForgotPasswordForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const demo = useMainAppDemo();
  const [success, setSuccess] = useState(false);

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (demo.ready) setSuccess(true);
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      {success ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Password reset preview</CardTitle>
            <CardDescription>
              This preview does not send email
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              No reset email was sent and no password was changed. Return to
              the sample sign-in screen to keep exploring.
            </p>
            <Link href="/auth/login" className="underline underline-offset-4">Back to sign in</Link>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Reset Your Password</CardTitle>
            <CardDescription>
              Use the sample email to preview password recovery.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleForgotPassword} method="post">
              <div className="flex flex-col gap-6">
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="m@example.com"
                    required
                    value={SAMPLE_EMAIL}
                    readOnly
                  />
                </div>
                <Button type="submit" className="w-full" disabled={!demo.ready}>
                  Preview password reset
                </Button>
              </div>
              <div className="mt-4 text-center text-sm">
                Already have an account?{" "}
                <Link
                  href="/auth/login"
                  className="underline underline-offset-4"
                >
                  Login
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
