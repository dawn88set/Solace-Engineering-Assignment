import { advocates } from "../../../db/schema";
import { allAdvocateData } from "../../../db/seed/advocates";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

export async function POST() {
  if (!process.env.DATABASE_URL) {
    return Response.json(
      { error: "Database URL not configured" },
      { status: 500 }
    );
  }

  try {
    const queryClient = postgres(process.env.DATABASE_URL);
    const db = drizzle(queryClient);
    const records = await db.insert(advocates).values(allAdvocateData).returning();

    return Response.json({ advocates: records });
  } catch (error) {
    console.error("Error seeding database:", error);
    return Response.json(
      { error: "Failed to seed database" },
      { status: 500 }
    );
  }
}
