export type SmartProfileInput = {
  age: number;
  gradeLevel: number;
  zipCode: string;
  agreementId: string;
  acceptSensitiveTerms: true;
};

export class ProfileError extends Error {
  constructor(message: string, readonly code: "invalid" | "auth" | "unavailable" | "agreement" | "guardian" | "exists" | "save") {
    super(message);
    this.name = "ProfileError";
  }
}

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function validateSmartProfileInput(value: unknown): SmartProfileInput {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new ProfileError("Enter your profile details.", "invalid");
  }
  const input = value as Record<string, unknown>;
  const keys = ["age", "gradeLevel", "zipCode", "agreementId", "acceptSensitiveTerms"];
  if (Object.keys(input).some(key => !keys.includes(key))) {
    throw new ProfileError("Send only the requested profile details.", "invalid");
  }
  if (typeof input.age !== "number" || !Number.isInteger(input.age) || input.age < 1 || input.age > 120) {
    throw new ProfileError("Enter a whole-number age between 1 and 120.", "invalid");
  }
  if (typeof input.gradeLevel !== "number" || !Number.isInteger(input.gradeLevel) || input.gradeLevel < 1 || input.gradeLevel > 12) {
    throw new ProfileError("Choose a grade from 1 through 12.", "invalid");
  }
  if (typeof input.zipCode !== "string" || !/^[0-9]{5}$/.test(input.zipCode)) {
    throw new ProfileError("Enter a five-digit ZIP code.", "invalid");
  }
  if (typeof input.agreementId !== "string" || !uuid.test(input.agreementId)) {
    throw new ProfileError("Read the current sensitive-data agreement.", "agreement");
  }
  if (input.acceptSensitiveTerms !== true) {
    throw new ProfileError("Explicitly accept the sensitive-data agreement before saving.", "agreement");
  }
  return input as SmartProfileInput;
}
