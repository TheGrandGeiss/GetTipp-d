'use client';

import { useState } from 'react';
import { useSolTransfer, useWallet } from '@solana/react-hooks';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SendTipButtonProps {
  amount: string;
  message: string;
  receiverAddress: string;
  receiverName: string;
  isOwner: boolean;
  onSuccess: () => void; // Used to clear the form on the parent page
}

export function SendTipButton({
  amount,
  message,
  receiverAddress,
  receiverName,
  isOwner,
  onSuccess,
}: SendTipButtonProps) {
  const wallet = useWallet();
  const isConnected = wallet.status === 'connected';
  const [isTransferring, setIsTransferring] = useState(false);
  const { send, isSending, signature } = useSolTransfer();

  const LAMPORTS_PER_SOL = 1_000_000_000n;

  function parseLamports(input: string) {
    const value = Number(input);
    if (!Number.isFinite(value) || value <= 0) return null;
    const lamports = BigInt(Math.floor(value * Number(LAMPORTS_PER_SOL)));
    return lamports > 0 ? lamports : null;
  }

  const handleSendTip = async () => {
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      alert('Please enter a valid amount.');
      return;
    }

    if (!isConnected) {
      alert('Please connect your Phantom wallet to send a tip.');
      return;
    }

    if (isOwner) {
      alert("You can't actually send real SOL to yourself!");
      return;
    }

    setIsTransferring(true);

    // TODO: The actual @solana/web3.js transaction will go right here!

    // Simulating the network request for now
    setTimeout(() => {
      alert(`Success! You tipped ${amount} SOL to ${receiverName}.`);
      setIsTransferring(false);
      onSuccess(); // Tells the parent component to clear the text inputs
    }, 1500);
  };

  return (
    <Button
      className={cn(
        'w-full py-6 text-lg font-medium shadow-lg',
        isOwner
          ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
          : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-900/20',
      )}
      onClick={handleSendTip}
      disabled={isSending || !amount || (isOwner && isConnected)}>
      {isSending ? (
        <Loader2 className='mr-2 h-5 w-5 animate-spin' />
      ) : isOwner ? (
        'This is your public page'
      ) : !isConnected ? (
        'Connect Wallet to Tip'
      ) : (
        `Support with ${amount ? amount : '...'} SOL`
      )}
    </Button>
  );
}
