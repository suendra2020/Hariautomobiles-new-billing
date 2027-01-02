import { useState } from 'react';
import { Loader2, LogIn } from 'lucide-react';
import { SHOP_INFO } from '../types/billing';

interface StaffLoginViewProps {
  onSignIn: (email: string, password: string) => Promise<void>;
}

export function StaffLoginView({ onSignIn }: StaffLoginViewProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Enter your staff email and password.');
      return;
    }
    setLoading(true);
    try {
      await onSignIn(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-sm p-5 sm:p-8">
        <div className="text-center pb-5 sm:pb-6 border-b border-slate-200">
          <img
            src="/assets/aistudio/hari-dark-D2QwU2dC_54005ea8.png"
            alt={SHOP_INFO.name}
            referrerPolicy="no-referrer"
            className="h-20 sm:h-24 w-auto mx-auto object-contain"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <h1 className="sr-only">{SHOP_INFO.name}</h1>
          <p className="text-sm font-medium text-slate-600 mt-2">
            {SHOP_INFO.tagline}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          <div>
            <h2 className="text-lg font-semibold text-navy-900">Staff Sign In</h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Only approved Hari Automobiles staff accounts can sign in.
            </p>
          </div>

          <div>
            <label htmlFor="staff-email" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Email
            </label>
            <input
              id="staff-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="staff@example.com"
              className="w-full h-12 px-4 text-base bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-navy-900 focus:ring-2 focus:ring-navy-900/15"
            />
          </div>

          <div>
            <label htmlFor="staff-password" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Password
            </label>
            <input
              id="staff-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full h-12 px-4 text-base bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-navy-900 focus:ring-2 focus:ring-navy-900/15"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 bg-red-50 border border-red-300 rounded-lg text-sm text-red-900"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 h-12 px-6 text-base font-semibold text-white bg-navy-900 rounded-lg hover:bg-navy-800 disabled:opacity-60 transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                <LogIn className="w-5 h-5" />
                Sign In
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
