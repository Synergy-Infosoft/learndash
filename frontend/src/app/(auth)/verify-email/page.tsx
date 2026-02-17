'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('No verification token provided.');
      return;
    }

    api.get(`/auth/verify-email?token=${token}`)
      .then((res) => {
        setStatus('success');
        setMessage(res.data.message);
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Verification failed');
      });
  }, [token]);

  return (
    <div className="max-w-md mx-auto mt-20 px-4">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 text-center">
        {status === 'loading' && (
          <>
            <div className="animate-spin h-8 w-8 border-t-2 border-emerald-500 rounded-full mx-auto mb-4"></div>
            <p className="text-gray-400">Verifying your email...</p>
          </>
        )}
        {status === 'success' && (
          <>
            <div className="text-4xl mb-4">✅</div>
            <h2 className="text-xl font-bold mb-2">Email Verified!</h2>
            <p className="text-gray-400 text-sm mb-4">{message}</p>
            <Link href="/login" className="text-emerald-400 hover:underline">Go to Login →</Link>
          </>
        )}
        {status === 'error' && (
          <>
            <div className="text-4xl mb-4">❌</div>
            <h2 className="text-xl font-bold mb-2">Verification Failed</h2>
            <p className="text-gray-400 text-sm mb-4">{message}</p>
            <Link href="/signup" className="text-emerald-400 hover:underline">Try signing up again →</Link>
          </>
        )}
      </div>
    </div>
  );
}
