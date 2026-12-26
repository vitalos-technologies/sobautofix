import { beforeEach, describe, expect, it, vi } from "vitest";

const harness = vi.hoisted(() => ({
  answer: { data: null as { staff_role: unknown } | null, error: null as { code: string; message: string } | null },
  signedIn: true,
}));

function client() {
  const query = { select: () => query, eq: () => query, maybeSingle: async () => harness.answer };
  return { from: () => query };
}

vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => client(),
  getAdminUser: async () => (harness.signedIn ? { user: { id: "staff-1" }, profile: { display_name: "Sam" }, mfaState: "verified" } : null),
}));

import { getStaffForRoute, getStaffRole, requireStaffAction, requireStaffPage, staffCan, StaffPermissionError } from "@/lib/exchange/staff";
import { staffRoles } from "@/lib/exchange/permissions";

const read = () => getStaffRole(client() as never, "staff-1");

describe("the staff role of a signed-in administrator", () => {
  beforeEach(() => {
    harness.answer = { data: { staff_role: "sales" }, error: null };
    harness.signedIn = true;
  });

  it.each([...staffRoles])("is the stored one: %s", async (role) => {
    harness.answer = { data: { staff_role: role }, error: null };
    await expect(read()).resolves.toBe(role);
  });

  it.each(["42703", "PGRST204"])("is the most limited one while the role column does not exist: %s", async (code) => {
    harness.answer = { data: null, error: { code, message: "no such column" } };
    await expect(read()).resolves.toBe("workshop");
    await expect(staffCan("staff-1", "finance.view")).resolves.toBe(false);
    await expect(staffCan("staff-1", "staff.manage")).resolves.toBe(false);
    await expect(requireStaffAction("finance.edit")).rejects.toBeInstanceOf(StaffPermissionError);
  });

  const unreadable: Array<[string, typeof harness.answer]> = [
    ["the database answers with an error", { data: null, error: { code: "57014", message: "canceling statement due to statement timeout" } }],
    ["there is no profile", { data: null, error: null }],
    ["the role is empty", { data: { staff_role: null }, error: null }],
    ["the role is one this version does not know", { data: { staff_role: "superuser" }, error: null }],
  ];

  describe.each(unreadable)("when %s", (_name, answer) => {
    beforeEach(() => { harness.answer = answer; });

    it("is refused, not assumed", async () => {
      await expect(read()).rejects.toBeInstanceOf(StaffPermissionError);
      await expect(requireStaffPage("exchange.view")).rejects.toBeInstanceOf(StaffPermissionError);
      await expect(requireStaffAction("exchange.view")).rejects.toBeInstanceOf(StaffPermissionError);
    });

    it("answers no to every permission and 403 to a route", async () => {
      await expect(staffCan("staff-1", "finance.view")).resolves.toBe(false);
      await expect(staffCan("staff-1", "exchange.view")).resolves.toBe(false);
      await expect(getStaffForRoute("exchange.view")).resolves.toEqual({ staff: null, status: 403 });
    });
  });

  it("still gives a route 401 when nobody is signed in, and lets the right role through", async () => {
    await expect(getStaffForRoute("exchange.view")).resolves.toMatchObject({ status: 200 });
    harness.signedIn = false;
    await expect(getStaffForRoute("exchange.view")).resolves.toEqual({ staff: null, status: 401 });
  });
});
