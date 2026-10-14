import { SignUpForm } from "@/components/sign-up-form";
import { AuthFrame, EntryScreen } from "@/components/connect/entry-layout";
export default function Page() {
  return (
    <EntryScreen>
      <AuthFrame>
        <SignUpForm />
      </AuthFrame>
    </EntryScreen>
  );
}
