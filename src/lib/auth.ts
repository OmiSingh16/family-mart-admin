'use client';

export const SESSION_KEY = 'fm-admin-session';

export function isLoggedIn(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(SESSION_KEY) === 'true';
}

export function login(): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SESSION_KEY, 'true');
}

export function logout(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(SESSION_KEY);
}