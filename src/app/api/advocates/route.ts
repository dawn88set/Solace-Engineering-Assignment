import { NextRequest } from "next/server";
import { advocates, reviews, appointments } from "../../../db/schema";
import { sql, ilike, or, and, eq, avg, count, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const search = searchParams.get("search") || "";
  const lastId = parseInt(searchParams.get("lastId") || "0");
  const limit = parseInt(searchParams.get("limit") || "6");

  // Force database connection - no fallback to mock data
  if (!process.env.DATABASE_URL) {
    return Response.json(
      { error: "Database not configured" },
      { status: 500 }
    );
  }

  try {
    const queryClient = postgres(process.env.DATABASE_URL);
    const db = drizzle(queryClient);
    
    // Build database query
    let data;
    
    if (search && lastId > 0) {
      const searchTerm = `%${search}%`;
      data = await db.select().from(advocates)
        .where(and(
          sql`${advocates.id} > ${lastId}`,
          or(
            ilike(advocates.firstName, searchTerm),
            ilike(advocates.lastName, searchTerm),
            ilike(advocates.city, searchTerm),
            ilike(advocates.degree, searchTerm),
            sql`${advocates.specialties}::text ILIKE ${searchTerm}`
          )
        ))
        .orderBy(advocates.id)
        .limit(limit + 1);
    } else if (search) {
      const searchTerm = `%${search}%`;
      data = await db.select().from(advocates)
        .where(or(
          ilike(advocates.firstName, searchTerm),
          ilike(advocates.lastName, searchTerm),
          ilike(advocates.city, searchTerm),
          ilike(advocates.degree, searchTerm),
          sql`${advocates.specialties}::text ILIKE ${searchTerm}`
        ))
        .orderBy(advocates.id)
        .limit(limit + 1);
    } else if (lastId > 0) {
      data = await db.select().from(advocates)
        .where(sql`${advocates.id} > ${lastId}`)
        .orderBy(advocates.id)
        .limit(limit + 1);
    } else {
      data = await db.select().from(advocates)
        .orderBy(advocates.id)
        .limit(limit + 1);
    }

    // Process pagination
    const hasMore = data.length > limit;
    const actualData = hasMore ? data.slice(0, limit) : data;
    const lastIdInResults = actualData.length > 0 ? actualData[actualData.length - 1].id : null;
    
    // Fetch review stats and next available appointment for each advocate
    const enrichedData = await Promise.all(actualData.map(async (advocate) => {
      // Get review stats
      const reviewStats = await db
        .select({
          averageRating: avg(reviews.rating),
          totalReviews: count(reviews.id)
        })
        .from(reviews)
        .where(eq(reviews.advocateId, advocate.id));
      
      // Get next available appointment (mock data for now)
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const availableTimes = ["9:00 AM", "10:00 AM", "2:00 PM", "3:00 PM", "4:00 PM"];
      const randomTime = availableTimes[Math.floor(Math.random() * availableTimes.length)];
      
      return {
        ...advocate,
        averageRating: reviewStats[0]?.averageRating ? parseFloat(reviewStats[0].averageRating as string) : 0,
        totalReviews: reviewStats[0]?.totalReviews ? parseInt(reviewStats[0].totalReviews as string) : 0,
        nextAvailable: {
          date: tomorrow.toISOString().split('T')[0],
          time: randomTime
        }
      };
    }));
    
    // Close database connection
    await queryClient.end();
    
    return Response.json({
      data: enrichedData,
      pagination: {
        hasMore,
        lastId: lastIdInResults,
        limit
      }
    });

  } catch (error) {
    console.error("Database connection failed:", error);
    return Response.json(
      { 
        error: "Database connection failed",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}