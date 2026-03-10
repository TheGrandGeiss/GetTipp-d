'use client';

import { useEffect, useState } from 'react';
import { useWallet } from '@solana/react-hooks';
import { getAllTips } from '@/lib/actions/dashboard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Loader2, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function TipsPage() {
  // --- CORRECTED WALLET PATTERN ---
  const wallet = useWallet();
  const isConnected = wallet.status === 'connected';
  const publicKey = isConnected
    ? wallet.session.account.address.toString()
    : null;

  const [tips, setTips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (publicKey) {
      getAllTips(publicKey).then((res) => {
        if (res.data) setTips(res.data);
        setLoading(false);
      });
    }
  }, [publicKey]); // Dependency on the derived key

  const filteredTips = tips.filter(
    (tip) =>
      (tip.message || '').toLowerCase().includes(search.toLowerCase()) ||
      (tip.senderAddress || '').toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <div>
          <h2 className='text-3xl font-bold tracking-tight text-white'>
            Transaction History
          </h2>
          <p className='text-zinc-400'>
            A detailed log of every tip you have received.
          </p>
        </div>
      </div>

      <Card className='border-white/5 bg-zinc-900/50 backdrop-blur-sm'>
        <CardHeader>
          <div className='flex items-center justify-between'>
            <CardTitle className='text-white'>All Tips</CardTitle>
            <div className='relative w-64'>
              <Search className='absolute left-2 top-2.5 h-4 w-4 text-zinc-500' />
              <Input
                placeholder='Search messages...'
                className='pl-8 bg-black/50 border-zinc-800 text-white focus-visible:ring-blue-600'
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className='flex justify-center py-10'>
              <Loader2 className='animate-spin text-white' />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className='border-zinc-800 hover:bg-transparent'>
                  <TableHead className='text-zinc-400'>Date</TableHead>
                  <TableHead className='text-zinc-400'>Sender</TableHead>
                  <TableHead className='text-zinc-400'>Message</TableHead>
                  <TableHead className='text-right text-zinc-400'>
                    Amount (SOL)
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTips.map((tip) => (
                  <TableRow
                    key={tip.id}
                    className='border-zinc-800 hover:bg-white/5'>
                    <TableCell className='text-zinc-300'>
                      {new Date(tip.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className='font-mono text-xs text-zinc-400'>
                      {tip.senderAddress
                        ? `${tip.senderAddress.slice(0, 4)}...${tip.senderAddress.slice(-4)}`
                        : 'Anon'}
                    </TableCell>
                    <TableCell className='text-zinc-300 max-w-75 truncate'>
                      {tip.message || '-'}
                    </TableCell>
                    <TableCell className='text-right font-medium text-green-400'>
                      +{tip.amount}
                    </TableCell>
                  </TableRow>
                ))}
                {!loading && filteredTips.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className='text-center py-10 text-zinc-500'>
                      No tips found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
