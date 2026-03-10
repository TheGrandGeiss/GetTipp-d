'use client';

import { useWallet } from '@solana/react-hooks';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { checkUserStatus } from '@/lib/actions/user';

export default function AuthListener() {
  const wallet = useWallet();
  const router = useRouter();
  const pathname = usePathname();

  const isConnected = wallet.status === 'connected';
  const publicKey = isConnected ? wallet.session.account.address : null;

  useEffect(() => {
    const handleAuthRouting = async () => {
      if (isConnected && publicKey) {
        const status = await checkUserStatus(publicKey.toString());

        if (status.exists) {
          // If they exist and are on the homepage, push them to the dashboard
          if (pathname === '/') {
            router.push('/dashboard');
          }
          return;
        } else {
          // NEW LOGIC: Only force onboarding if they connect from the homepage
          // or if they somehow try to sneak into the dashboard without an account.
          // If they are on a public profile (e.g., /chidera), leave them alone!
          if (pathname === '/' || pathname.startsWith('/dashboard')) {
            router.push('/onboarding');
          }
        }
      }
    };

    handleAuthRouting();
  }, [isConnected, publicKey, router, pathname]);

  return null;
}
