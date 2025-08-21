import { NextRequest } from "next/server";
import { advocates } from "../../../../db/schema";
import { advocateData } from "../../../../db/seed/advocates";
import { ilike, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get("q") || "";
  const useDatabase = searchParams.get("useDatabase") === "true" && process.env.DATABASE_URL;

  if (!query || query.length < 2) {
    return Response.json({ suggestions: [] });
  }

  try {
    if (useDatabase) {
      const queryClient = postgres(process.env.DATABASE_URL!);
      const db = drizzle(queryClient);
      const searchTerm = `%${query}%`;
      const suggestions = await db
        .select({
          firstName: advocates.firstName,
          lastName: advocates.lastName,
          city: advocates.city,
          degree: advocates.degree,
        })
        .from(advocates)
        .where(
          or(
            ilike(advocates.firstName, searchTerm),
            ilike(advocates.lastName, searchTerm),
            ilike(advocates.city, searchTerm)
          )
        )
        .limit(10);

      return Response.json({ suggestions });
    } else {
      const queryLower = query.toLowerCase();
      const suggestions = advocateData
        .filter((advocate) => {
          return (
            advocate.firstName.toLowerCase().includes(queryLower) ||
            advocate.lastName.toLowerCase().includes(queryLower) ||
            advocate.city.toLowerCase().includes(queryLower)
          );
        })
        .slice(0, 10)
        .map((advocate) => ({
          firstName: advocate.firstName,
          lastName: advocate.lastName,
          city: advocate.city,
          degree: advocate.degree,
        }));

      return Response.json({ suggestions });
    }
  } catch (error) {
    console.error("Error searching advocates:", error);
    return Response.json(
      { error: "Failed to search advocates" },
      { status: 500 }
    );
  }
}