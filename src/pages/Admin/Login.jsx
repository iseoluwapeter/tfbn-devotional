import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiBookOpen,
  FiCalendar,
  FiLoader,
} from "react-icons/fi";
import { supabase } from "../../components/supabaseClient";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setLoading(false);

    if (authError) {
      setError(
        "Incorrect email or password. Check your details and try again.",
      );
      return;
    }
    navigate("/admin");
  };

  return (
    <div className="grid min-h-screen bg-stone-50 text-slate-900 lg:grid-cols-2">
      {/* Brand panel */}
      <aside className="hidden flex-col justify-between bg-gradient-to-br from-[#0a2f63] via-[#0e3f84] to-[#1a56b8] px-12 py-12 text-white lg:flex xl:px-24">
        <div>
          <div className="mb-7 flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-white text-[#0a2f63]">
              <FiBookOpen size={22} />
            </span>
            <span className="text-3xl font-semibold tracking-tight">Tfbn</span>
          </div>

          <h1 className="mb-7 font-serif text-5xl leading-tight tracking-tight xl:text-6xl">
            Every morning,
            <br />
            ready to be read.
          </h1>

          <p className="max-w-lg text-xl leading-relaxed text-blue-100">
            Sign in to write, schedule and publish daily devotionals, and keep
            every reader's morning on time.
          </p>
        </div>

        <div>
          <div className="max-w-xl rounded-3xl bg-stone-50 px-9 py-7 text-slate-900 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#1a56b8]">
                Next devotional
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-800">
                <i className="h-2 w-2 rounded-full bg-amber-500" />
                Scheduled
              </span>
            </div>

            <p className="my-4 font-mono text-lg">walking-in-quiet-trust</p>

            <div className="flex items-center gap-3 text-slate-500">
              <span>Draft</span>
              <div className="relative h-px flex-1 bg-slate-200">
                <FiCalendar
                  size={18}
                  className="absolute -top-2 left-1/3 bg-stone-50 text-[#1a56b8]"
                />
              </div>
              <span>Live</span>
            </div>

            <div className="mt-5 flex justify-between border-t border-slate-200 pt-4 text-slate-500">
              <span>Publishes 6:00 AM</span>
              <span>Psalm 23:1–3</span>
            </div>
          </div>

          <p className="mt-5 text-sm text-blue-300">© 2026 Tfbn · Admin</p>
        </div>
      </aside>

      {/* Form panel */}
      <main className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-xl">
          <h2 className="mb-3 font-serif text-4xl font-medium tracking-tight">
            Welcome back
          </h2>
          <p className="mb-10 text-lg text-slate-500">
            Sign in to your admin account to continue.
          </p>

          <form onSubmit={handleSubmit} noValidate className="space-y-7">
            <div>
              <label htmlFor="email" className="text-lg font-medium">
                Email address
              </label>
              <div className="mt-3 flex h-14 items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 px-4 focus-within:border-[#1a56b8] focus-within:ring-4 focus-within:ring-blue-200">
                <FiMail size={20} className="text-slate-400" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-full min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-slate-400"
                />
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between">
                <label htmlFor="password" className="text-lg font-medium">
                  Password
                </label>
                <a
                  href="/forgot-password"
                  className="text-lg font-medium text-amber-600 hover:underline"
                >
                  Forgot password?
                </a>
              </div>
              <div className="mt-3 flex h-14 items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 px-4 focus-within:border-[#1a56b8] focus-within:ring-4 focus-within:ring-blue-200">
                <FiLock size={20} className="text-slate-400" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-full min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 px-4 py-3 text-base text-red-700"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !email || !password}
              className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#1a56b8] text-lg font-medium text-white transition hover:bg-[#14479c] disabled:cursor-not-allowed disabled:opacity-55"
            >
              {loading ? (
                <>
                  <FiLoader size={18} className="animate-spin" /> Signing in
                </>
              ) : (
                <>
                  Sign in <FiArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* <p className="mt-10 text-center text-lg text-slate-500">
            Don't have an account?{" "}
            <span className="font-medium text-slate-900">
              Contact the site owner
            </span>{" "}
            for access.
          </p> */}
        </div>
      </main>
    </div>
  );
};

export default Login;
