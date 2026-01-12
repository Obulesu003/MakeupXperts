import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(request: NextRequest) {
  try {
    const { token, password } = await request.json();

    if (!token || !password) {
      return NextResponse.json(
        { error: "Token and password are required" },
        { status: 400 }
      );
    }

    // 1. Find Token
    const verification = await prisma.verificationToken.findFirst({
      where: { token },
    });

    if (!verification) {
      return NextResponse.json(
        { error: "Invalid or expired token" },
        { status: 400 }
      );
    }

    // 2. Check Expiry
    if (new Date() > verification.expires) {
       // Delete expired token
       await prisma.verificationToken.delete({ where: { token } });
       return NextResponse.json(
        { error: "Token has expired" },
        { status: 400 }
      );
    }

    // 3. Hash Password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Update User
    await prisma.user.update({
      where: { email: verification.identifier },
      data: { password: hashedPassword },
    });

    // 5. Delete Token
    // We try/catch this delete in case of race conditions, but verify logic passed.
    await prisma.verificationToken.deleteMany({
      where: { identifier: verification.identifier },
    });

    return NextResponse.json({ success: true, message: "Password updated successfully" });

  } catch (error: any) {
    console.error("Reset Password Confirm Error:", error);
    return NextResponse.json(
      { error: "Failed to reset password" },
      { status: 500 }
    );
  }
}
