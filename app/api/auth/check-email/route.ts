import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Enter a valid email address." },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("users")
      .select("id")
      .eq("email", email)
      .not("auth_user_id", "is", null)
      .limit(1);

    if (error) {
      console.error("REBOX EMAIL CHECK DATABASE ERROR:", {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      });

      return NextResponse.json(
        {
          error: "Could not check this email.",
          ...(process.env.NODE_ENV === "development"
            ? { diagnostic: error.message, code: error.code }
            : {}),
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      registered: (data?.length ?? 0) > 0,
    });
  } catch (error) {
    console.error("REBOX EMAIL CHECK REQUEST ERROR:", error);

    return NextResponse.json(
      { error: "Request failed." },
      { status: 400 }
    );
  }
}
