export interface UserPreferences {
  units: "metric" | "imperial";
  emailUpdates: boolean;
}

export interface UserConsent {
  termsAccepted: boolean;
  termsAcceptedAt: string | null;
  privacyAccepted: boolean;
  privacyAcceptedAt: string | null;
  healthDataConsent: boolean;
  aiAssistantConsent: boolean;
}

/** Safe user profile returned to client components — never includes passwordHash. */
export interface UserProfile {
  id: string;
  name: string;
  preferredName: string;
  email: string;
  dateOfBirth: string | null;
  timezone: string;
  preferences: UserPreferences;
  consent: UserConsent;
  profileCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Safe server-serialized summary passed to the Dashboard view. */
export interface DashboardUserSummary {
  displayName: string;
  email: string;
  emailVerifiedAt: string | null;
  hasPreferredName: boolean;
  hasDateOfBirth: boolean;
  timezone: string;
  units: "metric" | "imperial";
  emailUpdates: boolean;
  healthDataConsent: boolean;
  aiAssistantConsent: boolean;
  profileCompleted: boolean;
  createdAt: string;
}
