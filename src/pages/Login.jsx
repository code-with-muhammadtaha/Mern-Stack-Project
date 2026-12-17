import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, TextField } from "@mui/material";
import AuthShell from "../components/AuthShell";
import PasswordField from "../components/PasswordField";
import { ErrorNote, linkCls } from "../components/Bits";
import { useAuth } from "../context/AuthContext";
import { errMsg } from "../lib/api";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(form.email.trim(), form.password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      sub="Log in to see what's new on the shelf."
      footer={
        <>
          New here? <Link to="/signup" className={linkCls}>Create an account</Link>
        </>
      }
    >
      <form onSubmit={submit} className="flex flex-col gap-4">
        {error && <ErrorNote>{error}</ErrorNote>}
        <TextField label="Email" type="email" autoComplete="email" required value={form.email} onChange={set("email")} />
        <PasswordField autoComplete="current-password" required value={form.password} onChange={set("password")} />
        <div className="-mt-1 text-right text-[13px]">
          <Link to="/forgot-password" className="text-muted underline decoration-line underline-offset-4 hover:text-ink">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" variant="contained" size="large" disabled={busy}>
          {busy ? "Logging in…" : "Log in"}
        </Button>
      </form>
    </AuthShell>
  );
}
