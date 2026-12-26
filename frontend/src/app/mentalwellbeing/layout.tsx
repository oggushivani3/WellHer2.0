import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { MentalWellbeingShell } from "@/components/mentalwellbeing/MentalWellbeingShell";

export const metadata: Metadata = {
  title: {
    default: "Mental Wellbeing",
    template: "%s | Mental Wellbeing | WellHer",
  },
  description:
    "Track your mood, explore gentle yoga, meditation, and educational acupressure guides, and reflect on sleep and stress in WellHer.",
};

async function AuthenticatedShell({ children }: { children: ReactNode }) {
  let userName: string | undefined;
  let userEmail: string | undefined;

  try {
    const session = await auth();
    userName = session?.user?.name ?? undefined;
    userEmail = session?.user?.email ?? undefined;
  } catch {
    // Allow shell rendering if AUTH_SECRET is not yet configured locally.
    userName = undefined;
    userEmail = undefined;
  }

  return (
    <MentalWellbeingShell userName={userName} userEmail={userEmail}>
      {children}
    </MentalWellbeingShell>
  );
}

function ShellFallback({ children }: { children: ReactNode }) {
  return (
    <MentalWellbeingShell>
      <div className="space-y-6">{children}</div>
    </MentalWellbeingShell>
  );
}

export default function MentalWellbeingLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <Suspense fallback={<ShellFallback>{children}</ShellFallback>}>
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}
