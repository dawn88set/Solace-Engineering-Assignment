import { NextRequest, NextResponse } from "next/server";
import { reviews, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

export async function POST(request: NextRequest) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { success: false, message: "Database not configured" },
      { status: 500 }
    );
  }

  const queryClient = postgres(process.env.DATABASE_URL);
  const db = drizzle(queryClient);

  try {
    const body = await request.json();
    const { advocateId, userId, rating, comment } = body;

    if (!advocateId || !userId || !rating || !comment) {
      await queryClient.end();
      return NextResponse.json(
        { success: false, message: "Missing required fields" },
        { status: 400 }
      );
    }

    if (rating < 1 || rating > 5) {
      await queryClient.end();
      return NextResponse.json(
        { success: false, message: "Rating must be between 1 and 5" },
        { status: 400 }
      );
    }

    const newReview = await db.insert(reviews).values({
      advocateId,
      userId,
      rating,
      comment,
    }).returning();

    await queryClient.end();

    return NextResponse.json({
      success: true,
      review: newReview[0],
    });
  } catch (error) {
    console.error("Error creating review:", error);
    await queryClient.end();
    return NextResponse.json(
      { success: false, message: "Failed to create review" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { success: false, message: "Database not configured" },
      { status: 500 }
    );
  }

  const queryClient = postgres(process.env.DATABASE_URL);
  const db = drizzle(queryClient);

  try {
    const searchParams = request.nextUrl.searchParams;
    const advocateId = searchParams.get("advocateId");

    if (!advocateId) {
      await queryClient.end();
      return NextResponse.json(
        { success: false, message: "Advocate ID is required" },
        { status: 400 }
      );
    }

    const advocateReviews = await db
      .select({
        id: reviews.id,
        rating: reviews.rating,
        comment: reviews.comment,
        helpful: reviews.helpful,
        createdAt: reviews.createdAt,
        userName: users.name,
      })
      .from(reviews)
      .leftJoin(users, eq(reviews.userId, users.id))
      .where(eq(reviews.advocateId, parseInt(advocateId)))
      .orderBy(desc(reviews.createdAt));

    await queryClient.end();

    return NextResponse.json({
      success: true,
      reviews: advocateReviews,
    });
  } catch (error) {
    console.error("Error fetching reviews:", error);
    await queryClient.end();
    return NextResponse.json(
      { success: false, message: "Failed to fetch reviews" },
      { status: 500 }
    );
  }
}