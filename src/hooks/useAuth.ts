'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { isLoggedIn } from '@/src/lib/auth';

export function useAuth(redirectIfNotLoggedIn = true) {
  const router = useRouter();
  const [authed, setAuthed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loggedIn = isLoggedIn();

    if (!loggedIn && redirectIfNotLoggedIn) {
      router.replace('/login');
      return;
    }

    setAuthed(loggedIn);
    setLoading(false);
  }, [router, redirectIfNotLoggedIn]);

  return { authed, loading };
}