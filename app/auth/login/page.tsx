import { AccountEntryForm } from "@/components/connect/account-entry-form";
import { AuthFrame, EntryScreen } from "@/components/connect/entry-layout";
export default function Page() {
  return (
    <EntryScreen contentId="login-content">
      <AuthFrame showBackLink={false}>
        <AccountEntryForm />
      </AuthFrame>
    </EntryScreen>
  );
}
