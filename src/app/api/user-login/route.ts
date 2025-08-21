import { NextRequest } from "next/server";
import { users } from "../../../../db/schema";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

export async function POST(request: NextRequest) {
  if (!process.env.DATABASE_URL) {
    return Response.json(
      { success: false, message: "Database not configured" },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return Response.json(
        { success: false, message: "Email and password are required" },
        { status: 400 }
      );
    }

    const queryClient = postgres(process.env.DATABASE_URL);
    const db = drizzle(queryClient);

    // Find user by email
    const user = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (user.length === 0) {
      await queryClient.end();
      return Response.json(
        { success: false, message: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user[0].password);

    if (!isPasswordValid) {
      await queryClient.end();
      return Response.json(
        { success: false, message: "Invalid email or password" },
        { status: 401 }
      );
    }

    await queryClient.end();

    // Return user without password
    const { password: _, ...userWithoutPassword } = user[0];

    return Response.json({
      success: true,
      user: userWithoutPassword,
      message: "Login successful",
    });

  } catch (error) {
    console.error("Login error:", error);
    return Response.json(
      { success: false, message: "Login failed" },
      { status: 500 }
    );
  }
}