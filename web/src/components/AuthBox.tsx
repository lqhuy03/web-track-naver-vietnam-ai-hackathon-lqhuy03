import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";

type Mode = "signin" | "signup" | "reset";

type Props = {
  /** Gọi khi đăng nhập thành công (mặc định: reload trang) */
  onSignedIn?: () => void;
  /** Chế độ mặc định khi mở form */
  defaultMode?: Mode;
  /** Emit khi chuyển chế độ */
  onModeChange?: (mode: Mode) => void;
  /** Ẩn nút OAuth nếu không muốn hiển thị */
  hideOAuth?: boolean;
};

export default function AuthBox({
  onSignedIn,
  defaultMode = "signin",
  onModeChange,
  hideOAuth = false,
}: Props) {
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [msg, setMsg] = useState<string>("");
  const [msgType, setMsgType] = useState<"ok" | "error" | "">("");
  const [loading, setLoading] = useState(false);

  const emailRef = useRef<HTMLInputElement>(null);
  const passRef = useRef<HTMLInputElement>(null);

  // Site URL cho redirect (config được qua Vite), fallback origin
  const site =
    ((import.meta.env.VITE_SITE_URL as string | undefined)?.trim() &&
      (import.meta.env.VITE_SITE_URL as string)) ||
    window.location.origin;

  // Cập nhật khi prop defaultMode đổi & emit onModeChange
  useEffect(() => {
    setMode(defaultMode);
    onModeChange?.(defaultMode);
  }, [defaultMode, onModeChange]);

  // Auto focus email khi mở form / đổi mode
  useEffect(() => {
    emailRef.current?.focus();
  }, [mode]);

  const switchMode = useCallback(
    (m: Mode) => {
      setMode(m);
      onModeChange?.(m);
      setMsg("");
      setMsgType("");
      // An toàn UX: khi đổi mode, ẩn password và không giữ mật khẩu cũ
      if (m !== "signin") setPassword("");
      setShowPass(false);
      // focus sẽ được effect ở trên xử lý
    },
    [onModeChange]
  );

  const title = useMemo(
    () =>
      mode === "signin"
        ? "Welcome back"
        : mode === "signup"
        ? "Create your account"
        : "Reset your password",
    [mode]
  );

  const btnLabel = useMemo(
    () => (mode === "signin" ? "Sign In" : mode === "signup" ? "Sign Up" : "Send Reset Link"),
    [mode]
  );

  const valid = useMemo(() => {
    const emailOk = /\S+@\S+\.\S+/.test(email);
    if (mode === "reset") return emailOk;
    const passOk = password.trim().length >= 6;
    return emailOk && passOk;
  }, [email, password, mode]);

  const handleError = useCallback(
    (e: any) => {
      console.error("[AuthBox] error:", e);
      const raw = e?.message || "Authentication error.";
      const pretty = /Supabase is not configured/i.test(raw)
        ? "Auth chưa được cấu hình ở môi trường này."
        : /invalid login credentials/i.test(raw)
        ? "Email hoặc mật khẩu không đúng."
        : /email not confirmed/i.test(raw)
        ? "Email chưa xác nhận. Hãy kiểm tra hộp thư."
        : /email rate limit|rate limit/i.test(raw)
        ? "Bạn thao tác quá nhanh. Thử lại sau 1–2 phút."
        : /already registered/i.test(raw)
        ? "Email đã tồn tại. Hãy Sign In."
        : /network|fetch failed|Failed to fetch/i.test(raw)
        ? "Không kết nối được máy chủ. Kiểm tra mạng và thử lại."
        : raw;

      setMsgType("error");
      setMsg(pretty);

      // Focus field phù hợp để sửa
      if (/invalid login credentials/i.test(raw) && passRef.current) {
        passRef.current.focus();
        passRef.current.select?.();
      } else if (!/\S+@\S+\.\S+/.test(email) && emailRef.current) {
        emailRef.current.focus();
        emailRef.current.select?.();
      }
    },
    [email]
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || loading) return;

    setMsg("");
    setMsgType("");
    setLoading(true);
    try {
      const cleanEmail = email.trim().toLowerCase();

      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { emailRedirectTo: `${site}/auth/callback` },
        });
        if (error) throw error;

        setMsgType("ok");
        setMsg("Đăng ký thành công. Hãy xác nhận email (nếu yêu cầu), sau đó Sign In.");
        switchMode("signin");
        // Không reload ở đây — cần người dùng sign in
      } else if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (error) throw error;

        setMsgType("ok");
        setMsg("Signed in.");
        (onSignedIn ?? (() => location.reload()))();
      } else {
        // reset
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${site}/auth/reset`,
        });
        if (error) throw error;

        setMsgType("ok");
        setMsg("Đã gửi email đặt lại mật khẩu. Vui lòng kiểm tra hộp thư.");
      }
    } catch (e: any) {
      handleError(e);
    } finally {
      setLoading(false);
    }
  }

  async function signInWithGoogle() {
    setMsg("");
    setMsgType("");
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${site}/auth/callback` },
      });
      if (error) throw error;
      // Nếu SDK không tự redirect:
      if (data?.url) {
        window.location.href = data.url;
      } else {
        setMsgType("error");
        setMsg("Không mở được trang đăng nhập Google.");
        setLoading(false);
      }
    } catch (e: any) {
      setLoading(false);
      handleError(e);
    }
  }

  const disabled = loading || !isSupabaseConfigured;

  return (
    <form
      onSubmit={submit}
      className="w-full max-w-md bg-[--surface] border border-[--border] rounded-[var(--radius)] shadow-[var(--shadow1)] p-4"
      aria-busy={loading}
      aria-describedby="auth-message"
    >
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <div className="text-lg font-semibold">{title}</div>
        <div className="text-xs text-[--text-2]">
          {mode === "signin" && (
            <button type="button" className="underline hover:opacity-80" onClick={() => switchMode("signup")}>
              Need an account?
            </button>
          )}
          {mode === "signup" && (
            <button type="button" className="underline hover:opacity-80" onClick={() => switchMode("signin")}>
              Have an account?
            </button>
          )}
          {mode !== "reset" ? (
            <>
              <span className="mx-1">·</span>
              <button type="button" className="underline hover:opacity-80" onClick={() => switchMode("reset")}>
                Forgot password?
              </button>
            </>
          ) : (
            <>
              <span className="mx-1">·</span>
              <button type="button" className="underline hover:opacity-80" onClick={() => switchMode("signin")}>
                Back to Sign In
              </button>
            </>
          )}
        </div>
      </div>

      {!isSupabaseConfigured && (
        <div className="mb-3 text-xs text-[--warn]">
          Supabase chưa cấu hình. Điền <code>VITE_SUPABASE_URL</code> và <code>VITE_SUPABASE_ANON_KEY</code> để bật đăng nhập.
        </div>
      )}

      {/* Email */}
      <div className="space-y-1 mb-3">
        <label htmlFor="auth-email" className="text-sm">Email</label>
        <input
          ref={emailRef}
          id="auth-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
          aria-invalid={!/\S+@\S+\.\S+/.test(email)}
          className="h-10 w-full rounded-lg bg-[--muted] border border-[--border] px-3 text-sm outline-none focus:ring-2 focus:ring-[--primary]"
          placeholder="you@example.com"
          disabled={disabled && mode !== "reset" ? false : disabled} /* vẫn cho reset khi chưa config? tuỳ bạn; để đồng nhất: disable all */
        />
      </div>

      {/* Password (ẩn khi reset) */}
      {mode !== "reset" && (
        <div className="space-y-1 mb-3">
          <label htmlFor="auth-password" className="text-sm">Password</label>
          <div className="relative">
            <input
              ref={passRef}
              id="auth-password"
              type={showPass ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              className="h-10 w-full rounded-lg bg-[--muted] border border-[--border] px-3 pr-20 text-sm outline-none focus:ring-2 focus:ring-[--primary]"
              placeholder="••••••••"
              aria-describedby="password-hint"
              disabled={disabled}
            />
            <button
              type="button"
              onClick={() => setShowPass((s) => !s)}
              className="absolute right-1 top-1 h-8 px-2 rounded-md border border-[--border] bg-[--surface] text-xs"
              aria-pressed={showPass}
              aria-label={showPass ? "Hide password" : "Show password"}
              disabled={disabled}
            >
              {showPass ? "Hide" : "Show"}
            </button>
          </div>
          <div id="password-hint" className="text-[11px] text-[--text-2]">
            ≥ 6 ký tự.
          </div>
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={!valid || disabled}
        className="h-10 w-full rounded-lg bg-[--primary] text-white text-sm font-semibold hover:bg-[--primary-600] disabled:opacity-60 disabled:cursor-not-allowed mb-2"
      >
        {loading ? "Please wait…" : btnLabel}
      </button>

      {/* OAuth */}
      {!hideOAuth && (
        <button
          type="button"
          onClick={signInWithGoogle}
          disabled={disabled}
          className="h-10 w-full rounded-lg border border-[--border] bg-[--surface] text-sm disabled:opacity-60"
        >
          Continue with Google
        </button>
      )}

      {/* Message */}
      {msg && (
        <div
          id="auth-message"
          aria-live="polite"
          role={msgType === "error" ? "alert" : "status"}
          className={msgType === "error" ? "text-xs text-red-600 mt-2" : "text-xs text-green-600 mt-2"}
        >
          {msg}
        </div>
      )}
    </form>
  );
}
