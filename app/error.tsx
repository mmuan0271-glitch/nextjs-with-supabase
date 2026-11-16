"use client";

import { RecoveryScreen } from "@/components/connect/recovery-screen";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <RecoveryScreen title="Let’s get you back on track." message="We couldn’t load this page. Try again, or return to the categories to keep exploring.">
    <button type="button" onClick={reset}>Try again</button>
  </RecoveryScreen>;
}
