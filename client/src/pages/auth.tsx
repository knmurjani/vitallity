import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Leaf, Mail, Lock, Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, signup } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        if (password.length < 8) {
          setError("Password must be at least 8 characters");
          setLoading(false);
          return;
        }
        await signup(email, password);
      }
    } catch (err: any) {
      const msg = err.message || "Something went wrong";
      try {
        const parsed = JSON.parse(msg.replace(/^\d+:\s*/, ""));
        setError(parsed.message || msg);
      } catch {
        setError(msg.replace(/^\d+:\s*/, ""));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-[420px]">
        {/* Logo */}
        <div className="flex flex-col items-center mb-10" data-testid="auth-logo">
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mb-4">
            <svg
              viewBox="0 0 40 40"
              className="w-9 h-9 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 36V18" />
              <path d="M20 18C20 18 12 12 12 6C12 3 14 2 16 2C18 2 20 5 20 8" />
              <path d="M20 18C20 18 28 12 28 6C28 3 26 2 24 2C22 2 20 5 20 8" />
              <path d="M20 26C17 26 11 24 8 20" />
              <path d="M20 30C23 30 29 28 32 24" />
            </svg>
          </div>
          <h1 className="font-display text-3xl font-bold text-foreground tracking-tight">
            Vitallity
          </h1>
          <p className="text-text-light text-sm mt-1.5">Your personal wellness journey</p>
        </div>

        {/* Toggle */}
        <div className="flex bg-card border border-border rounded-[100px] p-1 mb-8" data-testid="auth-toggle">
          <button
            type="button"
            onClick={() => { setIsLogin(true); setError(""); }}
            className={`flex-1 py-2.5 text-sm font-semibold rounded-[100px] transition-all ${
              isLogin
                ? "bg-primary text-white"
                : "text-text-mid hover:text-foreground"
            }`}
            data-testid="auth-login-tab"
          >
            Log In
          </button>
          <button
            type="button"
            onClick={() => { setIsLogin(false); setError(""); }}
            className={`flex-1 py-2.5 text-sm font-semibold rounded-[100px] transition-all ${
              !isLogin
                ? "bg-primary text-white"
                : "text-text-mid hover:text-foreground"
            }`}
            data-testid="auth-signup-tab"
          >
            Sign Up
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4" data-testid="auth-form">
          <div>
            <label className="vitallity-label">Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-light" />
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="vitallity-input pl-11"
                data-testid="auth-email"
              />
            </div>
          </div>

          <div>
            <label className="vitallity-label">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-light" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder={isLogin ? "Enter password" : "Min. 8 characters"}
                required
                minLength={isLogin ? 1 : 8}
                className="vitallity-input pl-11 pr-11"
                data-testid="auth-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-text-light hover:text-text-mid"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-rose-faded text-rose text-sm px-4 py-3 rounded-[14px] border border-rose/20" data-testid="auth-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="vitallity-btn-primary w-full flex items-center justify-center gap-2 mt-6"
            data-testid="auth-submit"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                {isLogin ? "Log In" : "Create Account"}
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Switch link */}
        <p className="text-center text-sm text-text-light mt-6">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => { setIsLogin(!isLogin); setError(""); }}
            className="text-primary font-semibold hover:underline"
            data-testid="auth-switch"
          >
            {isLogin ? "Sign Up" : "Log In"}
          </button>
        </p>
      </div>
    </div>
  );
}
