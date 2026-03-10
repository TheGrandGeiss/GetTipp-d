'use server';

import prisma from '../prisma';

export async function getDashboardData(walletAddress: string) {
  if (!walletAddress) return { error: 'No address provided' };

  try {
    // Fetch user and their recent tips in one query
    const user = await prisma.user.findUnique({
      where: { walletAddress },
      include: {
        tipsReceived: {
          orderBy: { createdAt: 'desc' },
          take: 10, // Fetch last 10 tips
        },
      },
    });

    if (!user) return { error: 'User not found' };

    // Calculate Stats on the fly
    const totalEarnings = user.tipsReceived.reduce(
      (acc, tip) => acc + tip.amount,
      0,
    );
    const totalTips = user.tipsReceived.length;
    const avgTip = totalTips > 0 ? (totalEarnings / totalTips).toFixed(2) : '0';

    return {
      success: true,
      username: user.username,
      stats: {
        earnings: totalEarnings.toFixed(2),
        count: totalTips,
        avg: avgTip,
      },
      recentTips: user.tipsReceived.map((tip) => ({
        ...tip,
        createdAt: tip.createdAt.toISOString(), // Convert dates to string for serialization
      })),
    };
  } catch (error) {
    console.error('Dashboard API Error:', error);
    return { error: 'Failed to load dashboard data' };
  }
}

// 2. GET ALL TIPS (For the History Page)
export async function getAllTips(walletAddress: string) {
  if (!walletAddress) return { error: 'No address' };

  try {
    const user = await prisma.user.findUnique({
      where: { walletAddress },
      include: {
        tipsReceived: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!user) return { data: [] };

    return {
      data: user.tipsReceived.map((tip) => ({
        ...tip,
        createdAt: tip.createdAt.toISOString(),
      })),
    };
  } catch (error) {
    return { error: 'Failed to fetch tips' };
  }
}

// 3. UPDATE PROFILE (For Settings Page)
export async function updateProfile(
  walletAddress: string,
  data: { displayName: string; bio: string },
) {
  try {
    await prisma.user.update({
      where: { walletAddress },
      data: {
        displayName: data.displayName,
        bio: data.bio,
      },
    });
    return { success: true };
  } catch (error) {
    return { error: 'Failed to update profile' };
  }
}

// 4. DELETE PROFILE
export async function deleteAccount(walletAddress: string) {
  try {
    await prisma.user.delete({
      where: { walletAddress },
    });

    return { success: true };
  } catch (error) {
    console.error('Error deleting account:', error);
    return { success: false, error: 'Failed to delete account' };
  }
}
