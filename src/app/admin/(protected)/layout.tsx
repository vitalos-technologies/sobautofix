import type { Viewport } from "next";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { getAdminNotificationSummary } from "@/lib/admin/notifications";
import { getStaffRole, StaffPermissionError } from "@/lib/exchange/staff";
import type { StaffRole } from "@/lib/exchange/permissions";
import { createAdminClient, getAdminUser } from "@/lib/supabase/server";

// Lets the mobile bottom navigation pad itself above the home indicator.
export const viewport: Viewport = { viewportFit: "cover" };

export default async function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdminUser({ requireMfa: false, allowTrustedDevice: true });
  if (!admin) redirect("/admin/login");
  if (admin.mfaState === "enrollment_required") redirect("/admin/mfa/enroll");
  if (admin.mfaState === "challenge_required") redirect("/admin/mfa");
  const client = createAdminClient();
  let role: StaffRole;
  try {
    role = client ? await getStaffRole(client, admin.user.id) : "workshop";
  } catch (error) {
    if (error instanceof StaffPermissionError) return <StaffAccessUnavailable message={error.message} />;
    throw error;
  }
  const notifications = await getAdminNotificationSummary();
  return <AdminShell displayName={admin.profile.display_name} notificationCount={notifications.count} role={role}>{children}</AdminShell>;
}

/** Shown instead of the admin when the person's role could not be read. The button reloads the page. */
function StaffAccessUnavailable({ message }: { message: string }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-bold">Staff access is unavailable</h1>
      <p>{message}</p>
      {/* A form, not a link: only a full page load reads the role again. */}
      <form action="/admin" method="get">
        <button type="submit" className="min-h-11 px-4 underline">Try again</button>
      </form>
    </main>
  );
}
