import { LoginForm } from "@/components/login-form";
import { AccountChoices, SignInEntry } from "@/components/connect/sign-in-entry";
import { Suspense } from "react";
import { accountHref, signInDestination } from "@/lib/auth/journey";

export const metadata = { title: "Sign in · ConnectPHL" };

type LoginQuery = Promise<{ next?: string | string[]; view?: string | string[] }>;

async function Login({ searchParams }: { searchParams: LoginQuery }) {
  const query = await searchParams;
  const nextHref = signInDestination(typeof query.next === "string" ? query.next : undefined);

  if (query.view === "form") {
    return (
      <SignInEntry backHref={accountHref("login", nextHref)}>
        <LoginForm nextHref={nextHref} />
      </SignInEntry>
    );
  }

  const signInParams = new URLSearchParams({ view: "form" });
  if (nextHref !== "/home") signInParams.set("next", nextHref);

  return (
    <SignInEntry>
      <AccountChoices signInHref={`/auth/login?${signInParams}`} signUpHref={accountHref("sign-up", nextHref)} />
    </SignInEntry>
  );
}

export default function Page({ searchParams }: { searchParams: LoginQuery }) {
  return (
    <Suspense fallback={<p className="sr-only" role="status">Loading sign-in options…</p>}>
      <Login searchParams={searchParams} />
    </Suspense>
  );
}
