import { useState } from 'react';
import { useApp }   from '../context/AppContext.jsx';

export default function LoginPage() {
  const { login, loading } = useApp();

  // Form state
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [role,     setRole]     = useState('lawyer');
  const [error,    setError]    = useState('');

  // handleLogin — called when form is submitted
  async function handleLogin(e) {
    e.preventDefault(); // prevent page reload
    setError('');

    // Call context.login() which calls api.login() internally
    const result = await login(email, password, role);

    if (!result.success) {
      // Show the error message from the backend
      // e.g., "Invalid email or password"
      setError(result.message);
    }
    // If success, AppContext sets user state
    // App.jsx watches user state and shows dashboard automatically
  }

  return (
    <div className="min-h-screen bg-grey-900 flex items-center justify-center">
      <div className="bg-white border border-stone-200 rounded-xl p-8 w-full max-w-md shadow-sm">

        {/* Logo + Title */}
        <div className="text-center mb-8">
          <div className="text-3xl font-serif font-medium text-stone-800 mb-1">
            ⚖️ DemoCase
          </div>
          <p className="text-stone-500 text-sm">Legal Case Management</p>
        </div>

        {/* Role Toggle */}
        <div className="flex rounded-lg border border-stone-200 p-1 mb-6">
          <button
            type="button"
            onClick={() => setRole('lawyer')}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
              role === 'lawyer'
                ? 'bg-stone-800 text-white'
                : 'text-stone-500 hover:text-stone-700'
            }`}
          >
            Lawyer
          </button>
          <button
            type="button"
            onClick={() => setRole('client')}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
              role === 'client'
                ? 'bg-stone-800 text-white'
                : 'text-stone-500 hover:text-stone-700'
            }`}
          >
            Client
          </button>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-stone-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-stone-400"
            />
          </div>

          {/* Error message from API */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-stone-800 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-stone-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Signing in...' : `Sign in as ${role}`}
          </button>
        </form>

        {/* {Demo credentials hint} */}
        {/* <div className="mt-6 p-3 bg-stone-50 rounded-lg text-xs text-stone-500">
          <p className="font-medium mb-1">Demo credentials:</p>
          <p>Lawyer: lawyer@firm.com </p>
          <p>Client: client@email.com </p>
        </div>  */}
      </div>
    </div>
  );
}
