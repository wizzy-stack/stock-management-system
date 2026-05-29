import React, { useState } from "react";
import api from "../api.js";
import { LogIn, UserPlus, Key, Eye, EyeOff, ShieldCheck } from "lucide-react";

interface LoginProps {
  onLoginSuccess: (username: string) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      if (isRegister) {
        // Register flow
        const response = await api.post("/auth/register", { username, password });
        if (response.data.success) {
          setSuccess("Account registered successfully! You can now log in.");
          setIsRegister(false);
          setPassword("");
        }
      } else {
        // Login flow
        const response = await api.post("/auth/login", { username, password });
        if (response.data.success) {
          const { user, token } = response.data;
          localStorage.setItem("sms_session_token", token);
          localStorage.setItem("sms_username", user.username);
          onLoginSuccess(user.username);
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Connection failure. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F172A] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden font-sans">
      {/* Background Ambience Accent */}
      <div className="absolute top-0 left-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md z-10 text-center">
        {/* App Logo */}
        <div className="flex justify-center items-center gap-2 mb-4">
          <div className="bg-gradient-to-tr from-cyan-500 to-teal-400 p-3 rounded-2xl shadow-lg shadow-cyan-500/20">
            <ShieldCheck className="h-8 w-8 text-[#0F172A]" />
          </div>
        </div>
        <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl font-sans">
          StockHub <span className="text-cyan-400">SMS</span>
        </h2>
        <p className="mt-2 text-sm text-slate-400 font-mono">
          Kigali City, Rwanda &bull; National Practice Exam 2026
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md z-10">
        <div className="bg-slate-900/80 backdrop-blur-md py-8 px-4 border border-slate-800 shadow-2xl rounded-3xl sm:px-10">
          <div className="mb-6 text-center">
            <h3 className="text-lg font-medium text-slate-200">
              {isRegister ? "Create a Store Manager Account" : "Store Manager Authentication"}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              {isRegister ? "Register login credentials to manage warehouse holdings" : "Enter credentials below to enter the terminal"}
            </p>
          </div>

          {error && (
            <div className="mb-4 bg-rose-950/40 border border-rose-800 text-rose-300 p-3 rounded-xl text-xs flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-rose-500 block animate-ping shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-4 bg-emerald-950/40 border border-emerald-800 text-emerald-300 p-3 rounded-xl text-xs flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 block animate-pulse" />
              <span>{success}</span>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="username" className="block text-xs font-medium text-slate-300 tracking-wider uppercase font-mono">
                Username
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. admin, manager"
                  className="block w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent text-sm font-sans"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-medium text-slate-300 tracking-wider uppercase font-mono">
                Password
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="block w-full bg-slate-950 border border-slate-800 rounded-xl pl-4 pr-12 py-3 text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-lg text-sm font-semibold text-[#0F172A] bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 hover:to-teal-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-cyan-400 transition-all cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <span className="w-5 h-5 border-2 border-[#0F172A] border-t-transparent rounded-full animate-spin" />
                ) : isRegister ? (
                  <>
                    <UserPlus className="w-4 h-4 text-[#0F172A]" />
                    Register Manager
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4 text-[#0F172A]" />
                    Access Dashboard
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 flex flex-col gap-4 text-center">
            <button
              onClick={() => {
                setIsRegister(!isRegister);
                setError(null);
                setSuccess(null);
              }}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-medium transition-colors cursor-pointer underline"
            >
              {isRegister ? "Already have an account? Sign In" : "Need to add a staff login? Register New User"}
            </button>

            <div className="border-t border-slate-800/60 pt-4 text-left">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-2">
                Available Developer Credentials:
              </span>
              <div className="grid grid-cols-2 gap-2 font-mono text-xs text-slate-400">
                <div className="bg-slate-950/90 p-2 rounded-lg border border-slate-800/40">
                  <span className="text-cyan-400 font-semibold block">Username:</span> admin
                  <span className="text-teal-400 font-semibold block mt-1">Password:</span> password123
                </div>
                <div className="bg-slate-950/90 p-2 rounded-lg border border-slate-800/40">
                  <span className="text-cyan-400 font-semibold block">Username:</span> manager
                  <span className="text-teal-400 font-semibold block mt-1">Password:</span> kigali2026
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
