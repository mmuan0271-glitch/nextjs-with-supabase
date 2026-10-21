import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";

export default function Page() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">
                Check your email
              </CardTitle>
              <CardDescription>Confirm your ConnectPHL account</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                If this email address is eligible for a new account, you&apos;ll
                receive a confirmation link. Open it in the same browser you used
                to sign up. If you already have an account, sign in instead.
              </p>
              <div className="mt-4 flex flex-wrap gap-4 text-sm">
                <Link href="/auth/login" className="underline underline-offset-4">
                  Sign in
                </Link>
                <Link
                  href="/auth/forgot-password"
                  className="underline underline-offset-4"
                >
                  Reset password
                </Link>
                <Link href="/home" className="underline underline-offset-4">
                  Continue as guest
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
