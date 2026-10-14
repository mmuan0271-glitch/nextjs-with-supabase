import Link from "next/link";
import { BrandLogo, LearningIllustration } from "./entry-layout";

export function Welcome() {
  return (
    <section className="entry-welcome" aria-labelledby="welcome-heading">
      <h1 id="welcome-heading" className="sr-only">
        Welcome to ConnectPHL
      </h1>
      <BrandLogo />
      <LearningIllustration />
      <Link className="welcome-sign-in auth-primary" href="/auth/login">
        Sign-In
      </Link>
      <Link className="welcome-sign-up auth-secondary" href="/auth/sign-up">
        Create Account
      </Link>
    </section>
  );
}
