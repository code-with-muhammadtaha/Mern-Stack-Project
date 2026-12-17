import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, TextField } from "@mui/material";
import AuthShell from "../components/AuthShell";
import PasswordField from "../components/PasswordField";
import { ErrorNote, linkCls } from "../components/Bits";
import api, { errMsg } from "../lib/api";

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "", age: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.username.trim().length < 3) return setError("Username must be at least 3 characters");
    if (form.password.length < 8) return setError("Password must be at least 8 characters");

    setBusy(true);
    try {
      const body = { username: form.username.trim(), email: form.email.trim(), password: form.password };
      if (form.age) body.age = Number(form.age);
      await api.post("/users/signup", body);
      navigate(`/verify?email=${encodeURIComponent(body.email)}`, { replace: true });
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Create account"
      sub="We'll email you a short code to confirm it's you."
      footer={
        <>
          Already have an account? <Link to="/login" className={linkCls}>Log in</Link>
        </>
      }
    >
      <form onSubmit={submit} className="flex flex-col gap-4">
        {error && <ErrorNote>{error}</ErrorNote>}
        <TextField label="Username" autoComplete="username" required value={form.username} onChange={set("username")} />
        <TextField label="Email" type="email" autoComplete="email" required value={form.email} onChange={set("email")} />
        <PasswordField autoComplete="new-password" required value={form.password} onChange={set("password")}
          helperText="At least 8 characters" />
        <TextField label="Age (optional)" type="number" value={form.age} onChange={set("age")}
          slotProps={{ htmlInput: { min: 1, max: 120 } }} />
        <Button type="submit" variant="contained" size="large" disabled={busy}>
          {busy ? "Creating…" : "Create account"}
        </Button>
      </form>
    </AuthShell>
  );
}
