import { sql } from "drizzle-orm";
import { customersTable, db, modifiersTable, productsTable } from "@workspace/db";

const PRODUCTS = [
  { name: "Banana Bread", category: "Food", basePrice: "3.40" },
  { name: "Butter Croissant", category: "Food", basePrice: "3.20" },
  { name: "Caffe Latte", category: "Beverage", basePrice: "4.20" },
  { name: "Cappuccino", category: "Beverage", basePrice: "3.90" },
  { name: "Ensaymada", category: "Food", basePrice: "2.90" },
  { name: "Espresso", category: "Beverage", basePrice: "2.80" },
  { name: "Ham and Cheese Toastie", category: "Food", basePrice: "5.50" },
  { name: "House Blend Beans 250g", category: "Retail", basePrice: "12.50" },
  { name: "Iced Americano", category: "Beverage", basePrice: "3.60" },
  { name: "Matcha Latte", category: "Beverage", basePrice: "4.80" },
  { name: "Reusable Tumbler", category: "Retail", basePrice: "15.00" },
  { name: "Spanish Latte", category: "Beverage", basePrice: "4.60" },
] as const;

const MODIFIERS = [
  { name: "Extra shot", additionalCost: "0.80" },
  { name: "Large size", additionalCost: "0.70" },
  { name: "Oat milk", additionalCost: "0.60" },
];

// Made-up people. 555-01xx numbers are reserved for fictional use.
const CUSTOMERS = [
  { name: "Chris Placeholder", phoneNumber: "(555) 555-0101", loyaltyPointsBalance: 120 },
  { name: "Jamie Demo", phoneNumber: "(555) 555-0102", loyaltyPointsBalance: 45 },
  { name: "Pat Example", phoneNumber: "(555) 555-0103", loyaltyPointsBalance: 80 },
];

/** Adds a sample menu and customers, only when the menu, add-ons and customer list are all empty. */
export async function seedDemoData(): Promise<void> {
  await db.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(4773103302)`);
    for (const table of [productsTable, modifiersTable, customersTable]) {
      const [row] = await tx.select({ id: table.id }).from(table).limit(1);
      if (row) return;
    }
    await tx.insert(productsTable).values([...PRODUCTS]);
    await tx.insert(modifiersTable).values(MODIFIERS);
    await tx.insert(customersTable).values(CUSTOMERS);
  });
}
