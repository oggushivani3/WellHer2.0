import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { MentalWellbeingShell } from "@/components/mentalwellbeing/MentalWellbeingShell";

export const metadata: Metadata = {
  title: {
    default: "HERMind",
    template: "%s | HERMind | WellHer",
  },
  description:
    "Track your mood, explore gentle yoga, meditation, and educational acupressure guides, and reflect on sleep and stress in WellHer.",
};

async function AuthenticatedShell({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/mentalwellbeing");
  }

  const userName = session.user.name ?? undefined;
  const userEmail = session.user.email ?? undefined;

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
