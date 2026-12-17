import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from "@mui/material";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import api, { errMsg } from "../lib/api";
import { ErrorNote, PageHead } from "../components/Bits";

export default function Settings() {
  const { user, refresh, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [username, setUsername] = useState(user.username);
  const [age, setAge] = useState(user.age ?? "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);

  const dirty = username.trim() !== user.username || String(age) !== String(user.age ?? "");

  const save = async (e) => {
    e.preventDefault();
    setError("");
    if (username.trim().length < 3) return setError("Username must be at least 3 characters");
    setBusy(true);
    try {
      const body = { username: username.trim() };
      if (age !== "") body.age = Number(age);
      await api.put("/users", body);
      await refresh();
      toast.success("Saved");
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const deleteAccount = async () => {
    try {
      await api.delete("/users");
      logout();
      navigate("/login", { replace: true });
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <div className="max-w-md">
      <PageHead title="Settings" />

      <form onSubmit={save} className="flex flex-col gap-4">
        {error && <ErrorNote>{error}</ErrorNote>}
        <TextField label="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
        <TextField label="Email" value={user.email} disabled helperText={user.isEmailVerified ? "Verified" : "Not verified"} />
        <TextField label="Age" type="number" value={age} onChange={(e) => setAge(e.target.value)}
          slotProps={{ htmlInput: { min: 1, max: 120 } }} />
        <div>
          <Button type="submit" variant="contained" disabled={!dirty || busy}>
            {busy ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </form>

      <section className="mt-14 border-t border-line pt-8">
        <h2 className="font-serif text-xl font-medium">Delete account</h2>
        <p className="mt-1.5 text-sm text-muted">This removes your account for good. It can't be undone.</p>
        <Button color="error" variant="outlined" sx={{ mt: 2 }} onClick={() => setConfirm(true)}>
          Delete my account
        </Button>
      </section>

      <Dialog open={confirm} onClose={() => setConfirm(false)}>
        <DialogTitle sx={{ fontFamily: '"Newsreader Variable", serif' }}>Delete your account?</DialogTitle>
        <DialogContent>
          <p className="m-0 text-sm text-muted">You'll be logged out and your account will be deleted.</p>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setConfirm(false)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={deleteAccount}>Delete</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
