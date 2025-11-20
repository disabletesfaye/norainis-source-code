import type { JSX } from 'react';
import { Navigate } from 'react-router-dom';

export function UnLoggedInRoute({ children }: { children: JSX.Element }) {
  const token = localStorage.getItem('token');
  return token ? <Navigate to="/dashboard" replace /> : children;
}
