import { NextRequest, NextResponse } from "next/server";
import { appointments, advocates, users } from "@/db/schema";
import { eq, and } from "drizzle-orm";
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
    const { advocateId, userId, date, time, notes } = body;

    if (!advocateId || !userId || !date || !time) {
      await queryClient.end();
      return NextResponse.json(
        { success: false, message: "Missing required fields" },
        { status: 400 }
      );
    }

    // Check if the slot is already booked
    const existingAppointment = await db
      .select()
      .from(appointments)
      .where(
        and(
          eq(appointments.advocateId, advocateId),
          eq(appointments.date, date),
          eq(appointments.time, time),
          eq(appointments.status, "confirmed")
        )
      );

    if (existingAppointment.length > 0) {
      await queryClient.end();
      return NextResponse.json(
        { success: false, message: "This time slot is already booked" },
        { status: 400 }
      );
    }

    const newAppointment = await db.insert(appointments).values({
      advocateId,
      userId,
      date,
      time,
      notes,
      status: "confirmed",
    }).returning();

    await queryClient.end();

    return NextResponse.json({
      success: true,
      appointment: newAppointment[0],
    });
  } catch (error) {
    console.error("Error creating appointment:", error);
    await queryClient.end();
    return NextResponse.json(
      { success: false, message: "Failed to create appointment" },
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
    const userId = searchParams.get("userId");
    const date = searchParams.get("date");

    let query = db
      .select({
        id: appointments.id,
        date: appointments.date,
        time: appointments.time,
        duration: appointments.duration,
        status: appointments.status,
        notes: appointments.notes,
        advocateName: advocates.firstName,
        advocateLastName: advocates.lastName,
        userName: users.name,
      })
      .from(appointments)
      .leftJoin(advocates, eq(appointments.advocateId, advocates.id))
      .leftJoin(users, eq(appointments.userId, users.id));

    const conditions = [];
    if (advocateId) {
      conditions.push(eq(appointments.advocateId, parseInt(advocateId)));
    }
    if (userId) {
      conditions.push(eq(appointments.userId, parseInt(userId)));
    }
    if (date) {
      conditions.push(eq(appointments.date, date));
    }

    if (conditions.length > 0) {
      query = query.where(conditions.length === 1 ? conditions[0] : and(...conditions));
    }

    const userAppointments = await query;

    await queryClient.end();

    return NextResponse.json({
      success: true,
      appointments: userAppointments,
    });
  } catch (error) {
    console.error("Error fetching appointments:", error);
    await queryClient.end();
    return NextResponse.json(
      { success: false, message: "Failed to fetch appointments" },
      { status: 500 }
    );
  }
}