"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useAuth, type UserRole } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";

type Mode = "login" | "register";
type IdentifierType = "email" | "phone" | null;

const ROLES: { value: UserRole; label: string; hint: string }[] = [
  { value: "user", label: "Buyer / Tenant", hint: "Search and save homes" },
  { value: "agent", label: "Agent", hint: "List and manage inventory" },
  { value: "builder", label: "Builder", hint: "Publish projects" },
];

/** Email if it has an "@", a phone number if it's mostly digits, otherwise undetermined. */
function detectIdentifier(value: string): IdentifierType {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.includes("@")) return "email";
  if (/^[+\d][\d\s-]{6,}$/.test(trimmed)) return "phone";
  return null;
}

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const { signInEmail, signUpEmail, signInGoogle, signInWithOtp, demoMode } =
    useAuth();

  const isRegister = mode === "register";

  const [name, setName] = useState("");
  const [role, setRole] = useState<UserRole>("user");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);

  const type = useMemo(() => detectIdentifier(identifier), [identifier]);

  const submitEmail = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (isRegister) {
        await signUpEmail(name, identifier, password, role);
        toast.success("Account created", {
          description: demoMode
            ? "Running in demo mode — no email was actually sent."
            : "Check your inbox for the verification link.",
        });
      } else {
        await signInEmail(identifier, password);
        toast.success("Welcome back");
      }
      router.push("/dashboard");
    } catch (error) {
      toast.error(isRegister ? "Could not create the account" : "Sign in failed", {
        description:
          error instanceof Error ? error.message : "Please check your details.",
      });
    } finally {
      setBusy(false);
    }
  };

  const sendOtp = () => {
    if (isRegister && !name.trim()) {
      toast.error("Enter your name first");
      return;
    }
    setOtpSent(true);
    toast.success("OTP sent", {
      description: demoMode
        ? "Demo mode — enter any 6 digits to continue."
        : `A 6-digit code is on its way to ${identifier}.`,
    });
  };

  const verifyOtp = async () => {
    setBusy(true);
    try {
      await signInWithOtp(identifier, otp, { name, role });
      toast.success("Verified");
      router.push("/dashboard");
    } catch (error) {
      toast.error("Verification failed", {
        description: error instanceof Error ? error.message : undefined,
      });
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setBusy(true);
    try {
      await signInGoogle();
      router.push("/dashboard");
    } catch {
      toast.error("Google sign-in was cancelled");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
        {isRegister ? "Create your account" : "Welcome back"}
      </h1>
      <p className="text-muted-foreground mt-2 text-sm">
        {isRegister
          ? "Register with your email or mobile number — whichever is easiest."
          : "Sign in with your email or mobile number."}
      </p>

      {demoMode && (
        <div className="bg-gold/12 text-gold-foreground dark:text-gold mt-5 flex items-start gap-2.5 rounded-xl px-4 py-3 text-xs">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" />
          <span>
            Firebase keys are not configured, so authentication is running in
            demo mode. Any credentials will sign you in locally.
          </span>
        </div>
      )}

      <div className="mt-6 space-y-4">
        {isRegister && (
          <>
            <div>
              <Label htmlFor="name" className="mb-1.5 text-xs font-semibold">
                Full name
              </Label>
              <div className="relative">
                <User className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Ankit Verma"
                  className="pl-9"
                />
              </div>
            </div>

            <div>
              <Label className="mb-2 block text-xs font-semibold">
                I am a
              </Label>
              <RadioGroup
                value={role}
                onValueChange={(v) => setRole(v as UserRole)}
                className="grid gap-2"
              >
                {ROLES.map((r) => (
                  <label
                    key={r.value}
                    htmlFor={`role-${r.value}`}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 transition-colors",
                      role === r.value
                        ? "border-brand bg-brand/6"
                        : "hover:border-brand/40",
                    )}
                  >
                    <RadioGroupItem value={r.value} id={`role-${r.value}`} />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">
                        {r.label}
                      </span>
                      <span className="text-muted-foreground block text-xs">
                        {r.hint}
                      </span>
                    </span>
                  </label>
                ))}
              </RadioGroup>
            </div>
          </>
        )}

        {/* Unified identifier — email or mobile, either works ------------ */}
        <div>
          <Label htmlFor="identifier" className="mb-1.5 text-xs font-semibold">
            Email or mobile number
          </Label>
          <div className="relative">
            {type === "phone" ? (
              <Phone className="text-brand absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            ) : (
              <Mail
                className={cn(
                  "absolute top-1/2 left-3 size-4 -translate-y-1/2",
                  type === "email" ? "text-brand" : "text-muted-foreground",
                )}
              />
            )}
            <Input
              id="identifier"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                setOtpSent(false);
                setOtp("");
              }}
              required
              autoComplete={isRegister ? "username" : "username"}
              placeholder="you@example.com or +91 98100 00000"
              className="pl-9"
            />
          </div>
          {!type && identifier.trim().length > 0 && (
            <p className="text-destructive mt-1.5 text-xs">
              Enter a valid email address or a mobile number.
            </p>
          )}
        </div>

        {/* Email path: password + submit ---------------------------- */}
        {type === "email" && (
          <form onSubmit={submitEmail} className="space-y-4">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <Label htmlFor="password" className="text-xs font-semibold">
                  Password
                </Label>
                {!isRegister && (
                  <Link
                    href="/forgot-password"
                    className="text-brand text-xs font-semibold hover:underline"
                  >
                    Forgot?
                  </Link>
                )}
              </div>
              <div className="relative">
                <Lock className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                <Input
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  placeholder="At least 6 characters"
                  className="pr-10 pl-9"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={busy}
              size="lg"
              className="bg-brand-gradient h-11 w-full font-semibold text-white"
            >
              {busy && <Loader2 className="size-4 animate-spin" />}
              {isRegister ? "Create account" : "Sign in"}
            </Button>
          </form>
        )}

        {/* Phone path: OTP -------------------------------------------- */}
        {type === "phone" && (
          <div className="space-y-4">
            {otpSent && (
              <div>
                <Label htmlFor="otp" className="mb-1.5 text-xs font-semibold">
                  6-digit code
                </Label>
                <Input
                  id="otp"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="••••••"
                  className="text-center text-lg tracking-[0.6em]"
                />
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setOtp("");
                  }}
                  className="text-brand mt-2 text-xs font-semibold hover:underline"
                >
                  Change number
                </button>
              </div>
            )}

            <Button
              type="button"
              onClick={otpSent ? verifyOtp : sendOtp}
              disabled={busy || (otpSent && otp.length !== 6)}
              size="lg"
              className="bg-brand-gradient h-11 w-full font-semibold text-white"
            >
              {busy && <Loader2 className="size-4 animate-spin" />}
              {otpSent ? "Verify & continue" : "Send OTP"}
            </Button>

            {/* Firebase phone auth mounts its invisible reCAPTCHA here. */}
            <div id="recaptcha-container" />
          </div>
        )}
      </div>

      <div className="my-6 flex items-center gap-3">
        <Separator className="flex-1" />
        <span className="text-muted-foreground text-xs font-medium">
          or continue with
        </span>
        <Separator className="flex-1" />
      </div>

      <Button
        variant="outline"
        size="lg"
        disabled={busy}
        onClick={handleGoogle}
        className="h-11 w-full font-semibold"
      >
        <GoogleGlyph /> Google
      </Button>

      <p className="text-muted-foreground mt-6 text-center text-sm">
        {isRegister ? "Already have an account?" : "New to Cloudaise?"}{" "}
        <Link
          href={isRegister ? "/login" : "/register"}
          className="text-brand font-semibold hover:underline"
        >
          {isRegister ? "Sign in" : "Create an account"}
        </Link>
      </p>

      {isRegister && (
        <p className="text-muted-foreground mt-4 text-center text-xs leading-relaxed">
          By creating an account you agree to our{" "}
          <Link href="/terms" className="underline">
            terms of use
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline">
            privacy policy
          </Link>
          .
        </p>
      )}
    </div>
  );
}

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.18a11 11 0 0 0 0 9.9l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1a11 11 0 0 0-9.82 6.05l3.66 2.84C6.71 7.29 9.14 5.38 12 5.38Z"
      />
    </svg>
  );
}
