import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";

export async function GET(req: Request) {
  try {
    const session = await auth.api.getSession({
      headers: req.headers,
    });

    if (!session?.user?.id) {
      return NextResponse.json({}, { status: 401 });
    }

    return NextResponse.json({
      userId: session.user.id,
    });

  } catch (error) {
    return NextResponse.json({}, { status: 401 });
  }
}
