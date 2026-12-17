import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, TextField } from "@mui/material";
import AuthShell from "../components/AuthShell";
import PasswordField from "../components/PasswordField";
import { ErrorNote, linkCls } from "../components/Bits";
import { useToast } from "../context/ToastContext";
import api, { errMsg } from "../lib/api";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const toast = useToast();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async (fn) => {
    setError("");
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const sendCode = (e) => {
    e.preventDefault();
    run(async () => {
      await api.post("/auth/forgotPasswordOTP", { email: email.trim() });
      toast.success("Code sent");
      setStep(2);
    });
  };

  const reset = (e) => {
    e.preventDefault();
    if (pw.length < 8) return setError("Password must be at least 8 characters");
    if (pw !== pw2) return setError("Passwords don't match");
    run(async () => {
      // backend: password = email wala code
      await api.post("/auth/updatePassword", {
        email: email.trim(),
        password: code.trim(),
        newPassword: pw,
        confirmPassword: pw2,
      });
      toast.success("Password updated. Log in with the new one.");
      navigate("/login", { replace: true });
    });
  };

  return (
    <AuthShell
      title={step === 1 ? "Reset password" : "Set a new password"}
      sub={step === 1 ? "Enter your email and we'll send a code." : `Enter the code sent to ${email}.`}
      footer={<Link to="/login" className={linkCls}>Back to log in</Link>}
    >
      {step === 1 ? (
        <form onSubmit={sendCode} className="flex flex-col gap-4">
          {error && <ErrorNote>{error}</ErrorNote>}
          <TextField label="Email" type="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} />
          <Button type="submit" variant="contained" size="large" disabled={busy}>
            {busy ? "Sending…" : "Send code"}
          </Button>
        </form>
      ) : (
        <form onSubmit={reset} className="flex flex-col gap-4">
          {error && <ErrorNote>{error}</ErrorNote>}
          <TextField
            label="Code from email"
            required
            autoFocus
            value={code}
            onChange={(e) => setCode(e.target.value)}
            slotProps={{ htmlInput: { style: { fontFamily: '"JetBrains Mono Variable", monospace', letterSpacing: "0.2em" } } }}
          />
          <PasswordField label="New password" autoComplete="new-password" required value={pw} onChange={(e) => setPw(e.target.value)} />
          <PasswordField label="Confirm new password" autoComplete="new-password" required value={pw2} onChange={(e) => setPw2(e.target.value)} />
          <Button type="submit" variant="contained" size="large" disabled={busy}>
            {busy ? "Updating…" : "Update password"}
          </Button>
          <Button variant="text" onClick={() => setStep(1)}>Use a different email</Button>
        </form>
      )}
    </AuthShell>
  );
}
