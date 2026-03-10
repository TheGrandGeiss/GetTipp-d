'use client';

import { useEffect, useState } from 'react';
import { useWallet } from '@solana/react-hooks';
import { getDashboardData } from '@/lib/actions/dashboard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { TipsChart } from '@/components/dashboard/tips-chart'; // <--- The new chart component
import {
  Copy,
  Check,
  Wallet,
  ArrowUpRight,
  TrendingUp,
  Users,
} from 'lucide-react';

export default function DashboardPage() {
  // 1. CONNECT WALLET AND GET THE ADDRESS
  const wallet = useWallet();

  const isConnected = wallet.status === 'connected';
  const publicKey = isConnected
    ? wallet.session.account.address.toString()
    : null;

  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  // 2. Fetch Data
  useEffect(() => {
    async function load() {
      if (!publicKey) return;

      const res = await getDashboardData(publicKey);
      if (res.success) {
        setData(res);
      }
      setIsLoading(false);
    }

    if (isConnected && publicKey) {
      load();
    }
  }, [isConnected, publicKey]);

  // 3. Smart Copy Link (Works on Localhost & Vercel)
  const copyLink = () => {
    if (!data?.username) return;

    const origin =
      typeof window !== 'undefined' && window.location.origin
        ? window.location.origin
        : '';

    navigator.clipboard.writeText(`${origin}/${data.username}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) return <DashboardSkeleton />;

  return (
    <div className='space-y-8 animate-in fade-in duration-700'>
      {/* HEADER SECTION */}
      <div className='flex flex-col md:flex-row md:items-center justify-between gap-4'>
        <div>
          <h2 className='text-3xl font-bold tracking-tight text-white'>
            Overview
          </h2>
          <p className='text-zinc-400 mt-1'>
            Welcome back. Here is your page performance.
          </p>
        </div>

        {/* SHARE CARD */}
        <div className='flex items-center gap-3 bg-blue-500/10 border border-blue-500/20 px-4 py-2 rounded-xl'>
          <div className='flex flex-col'>
            <span className='text-xs text-blue-300 font-medium uppercase tracking-wider'>
              Your Link
            </span>
            <span className='text-sm text-white font-mono'>
              {/* Visual only - shows 'tippd.xyz' or 'localhost' depending on where you are */}
              {typeof window !== 'undefined'
                ? window.location.host
                : 'Gettippd.app'}
              /{data?.username || '...'}
            </span>
          </div>
          <Button
            size='icon'
            variant='ghost'
            onClick={copyLink}
            className='h-8 w-8 text-blue-400 hover:text-white hover:bg-blue-500/20'>
            {copied ? (
              <Check className='h-4 w-4' />
            ) : (
              <Copy className='h-4 w-4' />
            )}
          </Button>
        </div>
      </div>

      {/* STATS GRID */}
      <div className='grid gap-4 md:grid-cols-3'>
        <StatCard
          title='Total Revenue'
          value={`${data?.stats?.earnings || '0.00'} SOL`}
          icon={<Wallet className='h-4 w-4 text-purple-400' />}
          subtext='Lifetime earnings'
          gradient='from-purple-500/10 to-transparent'
        />
        <StatCard
          title='Total Tips'
          value={data?.stats?.count || '0'}
          icon={<Users className='h-4 w-4 text-blue-400' />}
          subtext='Individual supporters'
          gradient='from-blue-500/10 to-transparent'
        />
        <StatCard
          title='Avg. Tip'
          value={`${data?.stats?.avg || '0.00'} SOL`}
          icon={<TrendingUp className='h-4 w-4 text-green-400' />}
          subtext='Per transaction'
          gradient='from-green-500/10 to-transparent'
        />
      </div>

      {/* RECENT ACTIVITY & CHART GRID */}
      <div className='grid gap-6 md:grid-cols-7'>
        {/* Recent Tips List (Left Side) */}
        <Card className='col-span-7 md:col-span-4 border-white/5 bg-zinc-900/50 backdrop-blur-sm'>
          <CardHeader>
            <CardTitle className='text-lg text-white'>
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!data?.recentTips?.length ? (
              <div className='flex flex-col items-center justify-center py-10 text-center space-y-3'>
                <div className='h-12 w-12 rounded-full bg-zinc-800/50 flex items-center justify-center'>
                  <Wallet className='h-6 w-6 text-zinc-600' />
                </div>
                <div className='space-y-1'>
                  <p className='text-white font-medium'>No tips yet</p>
                  <p className='text-sm text-zinc-500'>
                    Share your link to start receiving SOL!
                  </p>
                </div>
              </div>
            ) : (
              <div className='space-y-4'>
                {data.recentTips.map((tip: any, i: number) => (
                  <div
                    key={i}
                    className='group flex items-center justify-between p-3 rounded-lg hover:bg-white/5 transition-colors border border-transparent hover:border-white/5'>
                    <div className='flex items-center gap-4'>
                      <div className='h-10 w-10 rounded-full bg-linear-to-tr from-blue-600/20 to-purple-600/20 flex items-center justify-center border border-white/5'>
                        <ArrowUpRight className='h-4 w-4 text-white' />
                      </div>
                      <div className='space-y-1'>
                        <p className='text-sm font-medium text-white'>
                          {tip.senderAddress
                            ? `${tip.senderAddress.slice(0, 4)}...${tip.senderAddress.slice(-4)}`
                            : 'Anonymous'}
                        </p>
                        {tip.message && (
                          <p className='text-xs text-zinc-400 max-w-50 truncate'>
                            "{tip.message}"
                          </p>
                        )}
                      </div>
                    </div>
                    <div className='text-right'>
                      <div className='font-mono font-bold text-green-400'>
                        +{tip.amount} SOL
                      </div>
                      <div className='text-[10px] text-zinc-500 uppercase tracking-wide'>
                        {new Date(tip.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* GROWTH CHART (Right Side) */}
        <Card className='col-span-7 md:col-span-3 border-white/5 bg-zinc-900/50 backdrop-blur-sm flex flex-col'>
          <CardHeader>
            <CardTitle className='text-lg text-white'>Your Growth</CardTitle>
          </CardHeader>
          <CardContent className='flex-1 min-h-62.5 pl-0'>
            {/* The Chart Component */}
            <TipsChart data={data?.recentTips || []} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// --- Helper Components ---

function StatCard({ title, value, icon, subtext, gradient }: any) {
  return (
    <Card
      className={`border-white/5 bg-zinc-900/50 backdrop-blur-sm overflow-hidden relative`}>
      <div
        className={`absolute inset-0 bg-linear-to-br ${gradient} opacity-20 pointer-events-none`}
      />
      <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
        <CardTitle className='text-sm font-medium text-zinc-400'>
          {title}
        </CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className='text-2xl font-bold text-white tracking-tight'>
          {value}
        </div>
        <p className='text-xs text-zinc-500 mt-1'>{subtext}</p>
      </CardContent>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div className='space-y-8 p-4'>
      <div className='h-10 w-1/3 bg-zinc-800 rounded animate-pulse' />
      <div className='grid gap-4 md:grid-cols-3'>
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className='h-32 bg-zinc-800 rounded animate-pulse'
          />
        ))}
      </div>
      <div className='h-64 bg-zinc-800 rounded animate-pulse' />
    </div>
  );
}
