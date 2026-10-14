import { LoginForm } from "@/components/login-form";
import { AuthFrame, EntryScreen } from "@/components/connect/entry-layout";
export default function Page() {
  return (
    <EntryScreen>
      <AuthFrame>
        <LoginForm />
      </AuthFrame>
    </EntryScreen>
  );
}
