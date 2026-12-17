export type AuthEmailId = "confirmation" | "recovery" | "email_change" | "invite" | "magic_link" | "reauthentication" | "password_changed_notification" | "email_changed_notification" | "phone_changed_notification" | "mfa_factor_enrolled_notification" | "mfa_factor_unenrolled_notification" | "identity_linked_notification" | "identity_unlinked_notification";
type EmailDefinition = { id: AuthEmailId; label: string; subject: string; title: string; message: string; action?: string; code?: boolean; securityEvent?: boolean };
const confirmationLink = "{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&amp;type=signup";

export const AUTH_EMAILS: EmailDefinition[] = [
  { id:"confirmation", label:"Confirm account", subject:"Confirm your ConnectPHL account", title:"Your next step starts here.", message:"Welcome to ConnectPHL. Confirm your email to sign in and open your ConnectPHL homepage.", action:"Confirm email and open ConnectPHL" },
  { id:"recovery", label:"Reset password", subject:"Reset your ConnectPHL password", title:"Let’s get you back in.", message:"We received a request to reset your ConnectPHL password. Use the secure link below to choose a new password.", action:"Reset my password" },
  { id:"email_change", label:"Confirm email change", subject:"Confirm your new ConnectPHL email address", title:"Confirm your new email.", message:"You requested an email change for your ConnectPHL account. Confirm this address using the secure link below.", action:"Confirm email change" },
  { id:"invite", label:"Account invitation", subject:"You’re invited to ConnectPHL", title:"A place for your next step.", message:"You have been invited to ConnectPHL. Open your secure invitation to continue setting up your account.", action:"Open my invitation" },
  { id:"magic_link", label:"Sign-in link", subject:"Your secure ConnectPHL sign-in link", title:"Welcome back.", message:"If the teacher portal asked for a code, enter the code below on that page. Otherwise, use the secure sign-in link.", action:"Sign in to ConnectPHL", code:true },
  { id:"reauthentication", label:"Verification code", subject:"Your ConnectPHL verification code", title:"One more check.", message:"Enter this code in ConnectPHL to confirm the sensitive account action you requested. Keep this code private.", code:true },
  { id:"password_changed_notification", label:"Password changed", subject:"Your ConnectPHL password was changed", title:"Your password was updated.", message:"The password for your ConnectPHL account was changed.", securityEvent:true },
  { id:"email_changed_notification", label:"Email changed", subject:"Your ConnectPHL email address was changed", title:"Your account email changed.", message:"The email address used for your ConnectPHL account was changed.", securityEvent:true },
  { id:"phone_changed_notification", label:"Phone changed", subject:"Your ConnectPHL phone number was changed", title:"Your phone number changed.", message:"The phone number associated with your ConnectPHL account was changed.", securityEvent:true },
  { id:"mfa_factor_enrolled_notification", label:"Verification method added", subject:"A verification method was added to your ConnectPHL account", title:"A verification method was added.", message:"A new account verification method was added to your ConnectPHL account.", securityEvent:true },
  { id:"mfa_factor_unenrolled_notification", label:"Verification method removed", subject:"A verification method was removed from your ConnectPHL account", title:"A verification method was removed.", message:"An account verification method was removed from your ConnectPHL account.", securityEvent:true },
  { id:"identity_linked_notification", label:"Sign-in method connected", subject:"A sign-in method was connected to your ConnectPHL account", title:"A sign-in method was connected.", message:"A new sign-in identity was connected to your ConnectPHL account.", securityEvent:true },
  { id:"identity_unlinked_notification", label:"Sign-in method disconnected", subject:"A sign-in method was disconnected from your ConnectPHL account", title:"A sign-in method was disconnected.", message:"A sign-in identity was disconnected from your ConnectPHL account.", securityEvent:true },
];

export function authEmailHtml(email: EmailDefinition): string {
  const link = email.id === "confirmation" ? confirmationLink : "{{ .ConfirmationURL }}";
  const action = email.action ? `<p style="margin:28px 0"><a href="${link}" style="display:inline-block;padding:15px 24px;border-radius:12px;background:#023040;color:#ffffff;font-size:16px;font-weight:700;text-decoration:none">${email.action}</a></p><p style="font-size:13px;line-height:1.7;color:#526171">If the button does not open, copy this secure link into your browser:<br><a href="${link}" style="color:#023040;overflow-wrap:anywhere;word-break:break-all">${link}</a></p>` : "";
  const code = email.code ? '<div style="margin:28px 0;padding:22px;background:#f4f5f6;border-radius:12px;text-align:center;font-size:32px;font-weight:700;letter-spacing:7px;color:#023040">{{ .Token }}</div>' : "";
  const notice = email.securityEvent ? "If you did not make this change, contact ConnectPHL support and review your account security." : "If you did not request this email, do not use or forward its link or code. Contact support if you are concerned.";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${email.subject}</title></head><body style="margin:0;padding:0;background:#f3f4f5;color:#023040;font-family:Arial,Helvetica,sans-serif"><div style="display:none;font-size:1px;color:#f3f4f5;max-height:0;overflow:hidden">${email.subject} — ConnectPHL · Team Tech Nova</div><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:32px 16px"><table role="presentation" width="560" cellspacing="0" cellpadding="0" style="width:100%;max-width:560px;background:#eeecd6;border:1px solid #d2d5ce;border-radius:24px"><tr><td style="padding:36px 28px"><p style="margin:0 0 6px;font-size:28px;font-weight:800;letter-spacing:-1px">Connect<span style="color:#59657c">PHL</span></p><p style="margin:0 0 32px;font-size:13px;color:#526171">Your city. Your possibilities.</p><h1 style="margin:0 0 18px;font-size:28px;line-height:1.25;letter-spacing:-.5px">${email.title}</h1><p style="margin:0;font-size:16px;line-height:1.8">${email.message}</p>${action}${code}<p style="margin:26px 0 0;padding:16px;background:#f8f8f1;border-radius:12px;font-size:13px;line-height:1.8">${notice}</p><hr style="border:0;border-top:1px solid #cdd0c4;margin:28px 0"><p style="margin:0;font-size:13px;line-height:1.8">ConnectPHL · Team Tech Nova<br>Support: <a href="mailto:mmuan0271@launchpadphilly.org" style="color:#023040">mmuan0271@launchpadphilly.org</a></p><p style="margin:12px 0 0;font-size:12px;line-height:1.8;color:#526171">ConnectPHL support will never ask you to email your password or verification code. Check the sender and the destination of any link before using it.</p></td></tr></table></td></tr></table></body></html>`;
}

/** Subjects/body only: does not enable sign-in methods, notifications or SMTP. */
export function authEmailSettings() {
  return Object.fromEntries(AUTH_EMAILS.flatMap(email => [
    [`mailer_subjects_${email.id}`, email.subject],
    [`mailer_templates_${email.id}_content`, authEmailHtml(email)],
  ]));
}

export function authEmailPreview(id: AuthEmailId) {
  const email = AUTH_EMAILS.find(item => item.id === id) ?? AUTH_EMAILS[0];
  return authEmailHtml(email).replaceAll(confirmationLink, "#preview-link")
    .replaceAll("{{ .ConfirmationURL }}", "#preview-link").replaceAll("{{ .Token }}", "482913");
}
