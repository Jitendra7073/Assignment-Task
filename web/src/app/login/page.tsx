'use client';

import { Lock, Mail, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { fetchDemoAccountsRequest } from '../../api/auth.api';
import { CustomSelect } from '../../components/common/CustomSelect';
import { useAuth } from '../../context/AuthContext';
import type { AuthUser } from '../../types/auth.types';

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const router = useRouter();
  const [accounts, setAccounts] = useState<AuthUser[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      router.replace('/dashboard');
    }
  }, [isAuthenticated, router]);

  useEffect(() => {
    fetchDemoAccountsRequest()
      .then((list) => setAccounts(list))
      .catch(() => {
        // Non-fatal: manual sign-in still works
      });
  }, []);

  const handleSelectAccount = (accountId: string) => {
    setSelectedAccountId(accountId);
    const chosen = accounts.find((a) => a.id === accountId);
    if (!chosen) return;
    setEmail(chosen.email);
    setPassword(chosen.role === 'ADMIN' ? 'Admin@123' : 'Reception@123');
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await login(email.trim(), password);
      router.replace('/dashboard');
    } catch {
      setError('Invalid email or password. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f4f7fe] p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0f294d] text-lg font-bold text-white">
            +
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">HMS 360 Portal</h1>
            <p className="text-xs text-slate-500">
              Sign in with your hospital account
            </p>
          </div>
        </div>

        {accounts.length > 0 ? (
          <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <label
              htmlFor="test-account-select"
              className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500"
            >
              <Users className="h-3.5 w-3.5" />
              Test Account (Loaded from DB)
            </label>
            <CustomSelect
              id="test-account-select"
              ariaLabel="Test Account"
              value={selectedAccountId}
              placeholder="-- Choose a test user --"
              onChange={handleSelectAccount}
              options={accounts.map((acc) => ({
                value: acc.id,
                label: `${acc.hospital.name} · ${acc.role}`,
                description: acc.email,
              }))}
            />
          </div>
        ) : null}

        {error ? (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Email Address
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 focus-within:border-blue-500">
              <Mail className="h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                placeholder="name@hospital.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Password
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 focus-within:border-blue-500">
              <Lock className="h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-[#0f294d] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#173a6b] disabled:opacity-50"
          >
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
