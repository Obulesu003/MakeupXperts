import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get User (Artist is linked to User, points are on User)
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        userAchievements: {
          include: { achievement: true },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get All Achievements to show list
    const allAchievements = await prisma.achievement.findMany({
      where: { isActive: true },
    });

    // Map status
    const achievements = allAchievements.map((ach) => {
      const userAch = user.userAchievements.find(
        (ua) => ua.achievementId === ach.id,
      );
      return {
        id: ach.id,
        name: ach.name,
        description: ach.description,
        icon: ach.icon,
        completed: !!userAch?.isCompleted,
        progress: userAch ? userAch.progress : 0,
      };
    });

    // Marketplace Items
    const marketplaceItems = await prisma.marketplaceItem.findMany({
      where: { isActive: true },
      take: 6,
    });

    return NextResponse.json({
      points: user.loyaltyPointsBalance,
      tier: user.customerTier, // Reuse customer tier or add artist tier field later
      achievements,
      rewards: marketplaceItems.map((item) => ({
        id: item.id,
        name: item.name,
        description: item.description,
        cost: item.pointsCost,
      })),
    });
  } catch (error) {
    console.error("Error fetching rewards data:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
