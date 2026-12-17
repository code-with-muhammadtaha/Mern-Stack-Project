import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button, TextField } from "@mui/material";
import AuthShell from "../components/AuthShell";
import { ErrorNote, linkCls } from "../components/Bits";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import api, { errMsg } from "../lib/api";

const COOLDOWN = 30;

export default function VerifyOtp() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user, refresh } = useAuth();

  const [email, setEmail] = useState(params.get("email") || "");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const verify = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.post("/auth/verify-otp", { email: email.trim(), otp: otp.trim() });
      toast.success("Email verified");
      if (user) {
        await refresh();
        navigate("/", { replace: true });
      } else {
        navigate("/login", { replace: true });
      }
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    if (!email) return setError("Enter your email first");
    setError("");
    try {
      await api.post("/auth/resend-otp", { email: email.trim() });
      toast.success("New code sent");
      setWait(COOLDOWN);
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <AuthShell
      title="Check your email"
      sub={email ? `We sent a code to ${email}.` : "Enter the code we emailed you."}
      footer={
        <Link to={user ? "/" : "/login"} className={linkCls}>
          {user ? "Skip for now" : "Back to log in"}
        </Link>
      }
    >
      <form onSubmit={verify} className="flex flex-col gap-4">
        {error && <ErrorNote>{error}</ErrorNote>}
        {!params.get("email") && (
          <TextField label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        )}
        <TextField
          label="Verification code"
          required
          autoFocus
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          slotProps={{
            htmlInput: {
              maxLength: 6,
              autoComplete: "one-time-code",
              style: { fontFamily: '"JetBrains Mono Variable", monospace', letterSpacing: "0.35em", fontSize: 18 },
            },
          }}
        />
        <Button type="submit" variant="contained" size="large" disabled={busy || !otp}>
          {busy ? "Verifying…" : "Verify"}
        </Button>
        <Button variant="text" onClick={resend} disabled={wait > 0}>
          {wait > 0 ? `Resend code in ${wait}s` : "Resend code"}
        </Button>
      </form>
    </AuthShell>
  );
}
