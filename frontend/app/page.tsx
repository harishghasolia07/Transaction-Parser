'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  balance?: number;
  type: 'debit' | 'credit';
  category?: string;
  confidence: number;
  createdAt: string;
}

export default function HomePage() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const [text, setText] = useState('');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [loadingTxns, setLoadingTxns] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    console.log('Page: authLoading =', authLoading, 'user =', user);
    if (!authLoading && !user) {
      console.log('Page: Redirecting to login');
      router.push('/login');
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (user) {
      console.log('Page: User detected, fetching transactions');
      fetchTransactions();
    }
  }, [user]);

  const fetchTransactions = async (cursor?: string) => {
    try {
      console.log('Fetching transactions with cursor:', cursor);
      setLoadingTxns(true);
      const response = await api.get('/api/transactions', {
        params: cursor ? { cursor, limit: 10 } : { limit: 10 },
      });
      
      console.log('Transactions fetched:', response.data.transactions.length);
      
      if (cursor) {
        setTransactions(prev => [...prev, ...response.data.transactions]);
      } else {
        setTransactions(response.data.transactions);
      }
      
      setNextCursor(response.data.nextCursor);
      setHasMore(response.data.hasMore);
    } catch (err: unknown) {
      console.error('Failed to fetch transactions:', err);
      const error = err as { response?: { status?: number } };
      if (error.response?.status === 401) {
        console.error('Unauthorized - session might have expired');
      }
    } finally {
      setLoadingTxns(false);
    }
  };

  const handleExtract = async () => {
    if (!text.trim()) {
      setError('Please enter transaction text');
      return;
    }

    setError('');
    setSuccess('');
    setExtracting(true);

    try {
      const response = await api.post('/api/transactions/extract', { text });
      const count = response.data.count || 1;
      setSuccess(`${count} transaction${count > 1 ? 's' : ''} extracted successfully!`);
      setText('');
      // Refresh transactions
      fetchTransactions();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      setError(error.response?.data?.error || 'Failed to extract transaction');
    } finally {
      setExtracting(false);
    }
  };

  const loadMore = () => {
    if (nextCursor && !loadingTxns) {
      fetchTransactions(nextCursor);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-xl font-bold">Vessify Transaction Extractor</h1>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
                {user.name || user.email}
              </span>
              <Button onClick={logout} variant="outline" size="sm">
                Logout
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Extract Transaction */}
          <Card>
            <CardHeader>
              <CardTitle>Extract Transaction</CardTitle>
              <CardDescription>
                Paste bank statement text to extract and save transaction details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm">
                  {error}
                </div>
              )}
              {success && (
                <div className="bg-green-50 text-green-600 p-3 rounded-md text-sm">
                  {success}
                </div>
              )}
              <Textarea
                placeholder="Paste transaction text here..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={6}
                disabled={extracting}
              />
              <Button onClick={handleExtract} disabled={extracting}>
                {extracting ? 'Parsing...' : 'Parse & Save'}
              </Button>
            </CardContent>
          </Card>

          {/* Transactions Table */}
          <Card>
            <CardHeader>
              <CardTitle>Your Transactions</CardTitle>
              <CardDescription>
                {transactions.length === 0
                  ? 'No transactions yet. Extract your first transaction above.'
                  : `Showing ${transactions.length} transaction${transactions.length !== 1 ? 's' : ''}`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {transactions.length > 0 ? (
                <>
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                          <TableHead className="text-right">Balance</TableHead>
                          <TableHead className="text-right">Confidence</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {transactions.map((txn) => (
                          <TableRow key={txn.id}>
                            <TableCell>
                              {new Date(txn.date).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="font-medium">
                              {txn.description}
                            </TableCell>
                            <TableCell>
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  txn.type === 'credit'
                                    ? 'bg-green-100 text-green-700'
                                    : 'bg-red-100 text-red-700'
                                }`}
                              >
                                {txn.type}
                              </span>
                            </TableCell>
                            <TableCell>{txn.category || '-'}</TableCell>
                            <TableCell className="text-right">
                              ₹{txn.amount.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right">
                              {txn.balance ? `₹${txn.balance.toFixed(2)}` : '-'}
                            </TableCell>
                            <TableCell className="text-right">
                              {(txn.confidence * 100).toFixed(0)}%
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  {hasMore && (
                    <div className="mt-4 text-center">
                      <Button
                        onClick={loadMore}
                        disabled={loadingTxns}
                        variant="outline"
                      >
                        {loadingTxns ? 'Loading...' : 'Load More'}
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-center text-gray-500 py-8">
                  No transactions found. Extract your first transaction above.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
