import { and, count, eq, lt } from "drizzle-orm";
import { db, employeesTable, ordersTable } from "@workspace/db";
import { seedDemoData } from "./demo-data";
import { hashPin } from "./pin";

// A fixed ID marks the demo account, so no database change is needed.
export const DEMO_EMPLOYEE_ID = "de300000-0000-4000-8000-000000000001";
export const DEMO_NAME = "Demo Barista";
// Public on purpose: the sign-in screen shows it to visitors.
export const DEMO_PIN = "1234";

const ORDER_LIFETIME_MS = 60 * 60 * 1000;
const MAX_DEMO_ORDERS = 100;
let ready = false;

export function isDemoEnabled(): boolean {
  return process.env["DEMO_MODE"]?.trim().toLowerCase() === "true";
}

export function isDemoEmployee(employeeId: string): boolean {
  return employeeId === DEMO_EMPLOYEE_ID;
}

/**
 * Creates or restores the demo account. Returns false when the demo is off, or
 * when no administrator exists yet: first-time setup closes as soon as any
 * employee exists, so the demo account must never be the first one.
 */
export async function ensureDemoEmployee(): Promise<boolean> {
  if (!isDemoEnabled()) return false;
  if (ready) return true;
  const [admin] = await db
    .select({ id: employeesTable.id })
    .from(employeesTable)
    .where(and(eq(employeesTable.role, "Admin"), eq(employeesTable.isActive, true)))
    .limit(1);
  if (!admin) return false;

  const account = {
    fullName: DEMO_NAME,
    role: "Barista" as const,
    posPinHash: hashPin(DEMO_PIN),
    isActive: true,
  };
  await db
    .insert(employeesTable)
    .values({ id: DEMO_EMPLOYEE_ID, ...account })
    .onConflictDoUpdate({ target: employeesTable.id, set: account });
  await seedDemoData();
  ready = true;
  return true;
}

/**
 * True for the demo account while the demo is off. Checked in code instead of
 * stored, so a second server on the same database can't switch the demo off.
 */
export function isDemoLocked(employeeId: string): boolean {
  return isDemoEmployee(employeeId) && !isDemoEnabled();
}

/** Deletes old orders placed by demo visitors. No other orders are touched. */
export async function clearOldDemoOrders(): Promise<void> {
  await db
    .delete(ordersTable)
    .where(
      and(
        eq(ordersTable.employeeId, DEMO_EMPLOYEE_ID),
        lt(ordersTable.createdAt, new Date(Date.now() - ORDER_LIFETIME_MS)),
      ),
    );
}

export async function isDemoOrderLimitReached(): Promise<boolean> {
  const [orders] = await db
    .select({ value: count() })
    .from(ordersTable)
    .where(eq(ordersTable.employeeId, DEMO_EMPLOYEE_ID));
  return (orders?.value ?? 0) >= MAX_DEMO_ORDERS;
}
