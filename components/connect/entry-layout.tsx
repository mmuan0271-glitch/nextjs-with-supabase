import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function BrandLogo({ className = "" }: { className?: string }) {
  return (
    <Image
      src="/connectphl/logo.png"
      alt="ConnectPHL"
      width={2075}
      height={758}
      className={`entry-logo ${className}`}
      sizes="(max-width: 480px) 94vw, 380px"
      priority
    />
  );
}

export function LearningIllustration({
  className = "",
  sizes = "(max-width: 480px) 86vw, 350px",
}: {
  className?: string;
  sizes?: string;
}) {
  return (
    <Image
      src="/connectphl/learning-illustration.webp"
      alt=""
      width={920}
      height={613}
      className={`entry-illustration ${className}`}
      sizes={sizes}
      fetchPriority="high"
    />
  );
}

export function AuthFrame({
  children,
  showBackLink = true,
  backHref = "/auth/login",
  backLabel = "Back to sign in",
}: {
  children: React.ReactNode;
  showBackLink?: boolean;
  backHref?: string;
  backLabel?: string;
}) {
  return (
    <section className="entry-account">
      <div className="account-art">
        <Link href="/" className="entry-logo-link" aria-label="ConnectPHL welcome">
          <BrandLogo />
        </Link>
        <LearningIllustration />
        <p className="account-art-caption">Tutoring, internships, and activities for Philadelphia students.</p>
      </div>
      <div className="account-content">
        {showBackLink && (
          <Link href={backHref} className="auth-back">
            <ArrowLeft size={18} aria-hidden="true" /> {backLabel}
          </Link>
        )}
        {children}
      </div>
    </section>
  );
}

export function EntryScreen({
  children,
  contentId = "main-content",
}: {
  children: React.ReactNode;
  contentId?: string;
}) {
  return (
    <div className="entry-shell">
      <a
        href={`#${contentId}`}
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-xl focus:bg-white focus:px-4 focus:py-3"
      >
        Skip to content
      </a>
      <main id={contentId} className="entry-main" tabIndex={-1}>
        {children}
      </main>
      <footer className="entry-footer">
        <span>Built by Tech Nova</span>
      </footer>
    </div>
  );
}
