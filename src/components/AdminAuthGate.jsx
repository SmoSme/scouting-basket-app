import React, { useState, useEffect } from 'react';
import { Lock, Mail, Eye, EyeOff, Loader2, AlertCircle, Shield, Languages } from 'lucide-react';
import { IS_PUBLIC_MODE, IS_ADMIN_MODE } from '../config/appMode';
import { supabase } from '../services/supabase';
import { useLanguage } from '../context/LanguageContext';
import bbaLogo from '../assets/bba-logo.png';

function AdminSessionGate({ children }) {
  const { language, setLanguage } = useLanguage();
  const isIt = language === 'it';

  const [checking, setChecking] = useState(true);
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let mounted = true;

    async function checkInitialSession() {
      try {
        const { data } = await supabase.auth.getSession();
        if (mounted) {
          setSession(data?.session || null);
        }
      } catch (err) {
        if (mounted) {
          setSession(null);
        }
      } finally {
        if (mounted) {
          setChecking(false);
        }
      }
    }

    checkInitialSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession || null);
      setChecking(false);
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setErrorMsg(
        isIt
          ? 'Inserisci email e password per accedere.'
          : 'Please enter both email and password.'
      );
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password
      });

      if (error) {
        const raw = (error.message || '').toLowerCase();
        if (raw.includes('invalid login credentials') || raw.includes('invalid_credentials')) {
          setErrorMsg(
            isIt
              ? 'Credenziali non valide. Verifica email e password.'
              : 'Invalid credentials. Please check your email and password.'
          );
        } else if (raw.includes('email not confirmed')) {
          setErrorMsg(
            isIt
              ? 'Account email non confermato in Supabase Auth.'
              : 'Email account is not confirmed in Supabase Auth.'
          );
        } else {
          setErrorMsg(
            isIt
              ? `Accesso non riuscito: ${error.message}`
              : `Sign in failed: ${error.message}`
          );
        }
      }
    } catch (err) {
      setErrorMsg(
        isIt
          ? 'Errore di connessione durante l’autenticazione.'
          : 'Network error while authenticating.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen w-full bg-[#F4F6F8] flex flex-col items-center justify-center p-4 text-[#022D32]">
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm px-8 py-7 flex flex-col items-center gap-3">
          <Loader2 className="w-7 h-7 text-[#0CA17A] animate-spin" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
            {isIt ? 'Verifica sessione coach...' : 'Verifying coach session...'}
          </span>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen w-full bg-[#F4F6F8] flex flex-col items-center justify-center p-4 text-[#022D32]">
        <div className="w-full max-w-md bg-white border border-slate-200/80 rounded-2xl shadow-md overflow-hidden">
          {/* Brand Header */}
          <div className="bg-[#022D32] text-white px-6 py-5 border-b-4 border-[#0CA17A] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 flex items-center justify-center flex-none bg-white/5 p-1 rounded-xl border border-white/10">
                <img
                  src={bbaLogo}
                  alt="Baronissi Basketball Academy"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h1 className="text-sm font-black uppercase tracking-wider text-white leading-tight">
                  BBA Statistics
                </h1>
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#A7F3D0] mt-0.5 flex items-center gap-1">
                  <Shield className="w-3 h-3 text-[#0CA17A]" />
                  <span>{isIt ? 'Area Riservata Staff' : 'Staff Admin Portal'}</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setLanguage(isIt ? 'en' : 'it')}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#011C20] border border-[#0CA17A]/40 hover:border-[#0CA17A] text-white text-[11px] font-black transition-colors cursor-pointer"
              title={isIt ? 'Switch to English' : 'Passa a Italiano'}
            >
              <Languages className="w-3.5 h-3.5 text-[#0CA17A]" />
              <span className={isIt ? 'text-[#0CA17A]' : 'text-white/60'}>IT</span>
              <span className="text-white/30">|</span>
              <span className={!isIt ? 'text-[#0CA17A]' : 'text-white/60'}>EN</span>
            </button>
          </div>

          {/* Login Form Body */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="space-y-1">
              <h2 className="text-base font-extrabold text-[#022D32] tracking-tight">
                {isIt ? 'Accesso Coach' : 'Coach Sign In'}
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                {isIt
                  ? 'Accedi con le credenziali autorizzate per gestire scouting, match e archivio.'
                  : 'Sign in with your authorized credentials to manage live scouting and match records.'}
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="bg-rose-50 border border-rose-200 text-rose-700 px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 flex-none mt-0.5 text-rose-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-email"
                    type="email"
                    autoComplete="email"
                    required
                    disabled={submitting}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="coach@baronissibasket.it"
                    className="w-full bg-[#F8F9FA] border border-slate-200 focus:border-[#0CA17A] focus:bg-white rounded-xl pl-9 pr-3 py-2.5 text-sm font-medium text-[#022D32] focus:outline-none transition-colors disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    disabled={submitting}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-[#F8F9FA] border border-slate-200 focus:border-[#0CA17A] focus:bg-white rounded-xl pl-9 pr-10 py-2.5 text-sm font-medium text-[#022D32] focus:outline-none transition-colors disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(prev => !prev)}
                    disabled={submitting}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#022D32] transition-colors cursor-pointer"
                    aria-label={
                      showPassword
                        ? (isIt ? 'Nascondi password' : 'Hide password')
                        : (isIt ? 'Mostra password' : 'Show password')
                    }
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#0CA17A] hover:bg-[#0CA17A]/90 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-xs uppercase tracking-wider py-3 px-4 rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{isIt ? 'Accesso in corso...' : 'Signing in...'}</span>
                </>
              ) : (
                <span>{isIt ? 'Accedi al Workspace' : 'Sign In to Workspace'}</span>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export default function AdminAuthGate({ children }) {
  if (IS_PUBLIC_MODE || !IS_ADMIN_MODE) {
    return <>{children}</>;
  }
  return <AdminSessionGate>{children}</AdminSessionGate>;
}
