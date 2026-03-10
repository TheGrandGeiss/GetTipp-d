'use client';

import { useEffect, useState } from 'react';
import { useWallet } from '@solana/react-hooks';
import { getProfileByUsername } from '@/lib/actions/user';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Sparkles, Wallet, ShieldCheck } from 'lucide-react';
import { SendTipButton } from '@/components/dashboard/sendTipButton'; // Import the new component

const PRESET_AMOUNTS = [0.1, 0.5, 1.0];

export function TippingPage({ username }: { username: string }) {
  const wallet = useWallet();
  const isConnected = wallet.status === 'connected';
  const connectedAddress = isConnected
    ? wallet.session.account.address.toString()
    : null;

  const [isLoading, setIsLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);

  // Form State (isSending is gone, moved to the button!)
  const [amount, setAmount] = useState<string>('');
  const [message, setMessage] = useState('');

  const currentHost =
    typeof window !== 'undefined' ? window.location.host : 'tippd.app';

  useEffect(() => {
    if (!username) {
      setIsLoading(false);
      return;
    }

    getProfileByUsername(username)
      .then((res) => {
        if (res.success && res.data) {
          setProfile(res.data);
        }
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, [username]);

  const isOwner = profile && connectedAddress === profile.walletAddress;

  // Function to pass down to the button to clear the form
  const handleSuccess = () => {
    setAmount('');
    setMessage('');
  };

  if (isLoading) {
    return (
      <div className='flex min-h-screen items-center justify-center bg-[#0a0a0a]'>
        <Loader2 className='h-8 w-8 animate-spin text-zinc-500' />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className='flex min-h-screen items-center justify-center bg-[#0a0a0a] text-zinc-400'>
        User not found.
      </div>
    );
  }

  return (
    <div className='flex min-h-screen w-full items-center justify-center py-10 bg-[#0a0a0a]'>
      <div className='w-full max-w-lg space-y-6 px-4'>
        {/* PROFILE HEADER CARD */}
        <Card className='border-white/5 bg-zinc-900/50 backdrop-blur-sm text-center pt-8 relative overflow-hidden'>
          {isOwner && (
            <div className='absolute top-4 right-4 flex items-center gap-1 bg-blue-600/20 text-blue-400 text-[10px] uppercase font-bold px-2 py-1 rounded border border-blue-500/20'>
              <ShieldCheck className='h-3 w-3' />
              Owner View
            </div>
          )}

          <CardHeader className='flex flex-col items-center space-y-4 pb-2'>
            <div className='flex h-20 w-20 items-center justify-center rounded-full bg-linear-to-tr from-blue-600 to-purple-600 shadow-xl shadow-blue-900/20'>
              <Sparkles className='h-8 w-8 text-white' />
            </div>

            <div className='space-y-1'>
              <h1 className='text-2xl font-bold tracking-tight text-white'>
                {profile.displayName || profile.username}
              </h1>
              <p className='text-sm font-mono text-zinc-400'>
                {currentHost}/{profile.username}
              </p>
            </div>
          </CardHeader>
          <CardContent>
            <p className='text-zinc-300 text-sm leading-relaxed px-4'>
              {profile.bio || 'No bio provided yet.'}
            </p>
          </CardContent>
        </Card>

        {/* TIPPING CARD */}
        <Card className='border-white/5 bg-zinc-900/50 backdrop-blur-sm overflow-hidden'>
          <div className='bg-blue-600/10 p-4 border-b border-white/5 flex items-center gap-2'>
            <Wallet className='h-4 w-4 text-blue-400' />
            <span className='text-sm font-medium text-blue-400'>
              Send a Tip
            </span>
          </div>

          <CardContent className='space-y-6 pt-6'>
            <div className='space-y-3'>
              <label className='text-sm font-medium text-zinc-200'>
                Select Amount (SOL)
              </label>
              <div className='grid grid-cols-3 gap-3'>
                {PRESET_AMOUNTS.map((preset) => (
                  <Button
                    key={preset}
                    type='button'
                    variant='outline'
                    onClick={() => setAmount(preset.toString())}
                    className={`border-zinc-800 bg-black/50 hover:bg-blue-600/20 hover:text-blue-400 hover:border-blue-500/50 transition-all ${
                      amount === preset.toString()
                        ? 'border-blue-500 text-blue-400 bg-blue-600/10'
                        : 'text-zinc-400'
                    }`}>
                    {preset}
                  </Button>
                ))}
              </div>

              <div className='relative'>
                <Input
                  type='number'
                  step='0.01'
                  min='0'
                  placeholder='Custom amount'
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className='bg-black/50 border-zinc-800 text-white pl-4 pr-12 focus-visible:ring-blue-600'
                />
                <span className='absolute right-4 top-1/2 -translate-y-1/2 text-sm text-zinc-500 font-medium'>
                  SOL
                </span>
              </div>
            </div>

            <div className='space-y-3'>
              <label className='text-sm font-medium text-zinc-200'>
                Leave a Message (Optional)
              </label>
              <Textarea
                placeholder='Say something nice...'
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className='min-h-25 resize-none bg-black/50 border-zinc-800 text-white focus-visible:ring-blue-600'
              />
            </div>

            {/* PLUG IN THE NEW COMPONENT HERE */}
            <SendTipButton
              amount={amount}
              message={message}
              receiverAddress={profile.walletAddress}
              receiverName={profile.displayName || profile.username}
              isOwner={isOwner}
              onSuccess={handleSuccess}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
