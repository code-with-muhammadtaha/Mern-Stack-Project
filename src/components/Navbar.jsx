import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Divider, Menu, MenuItem } from "@mui/material";
import { useAuth } from "../context/AuthContext";
import { isAdmin } from "../lib/format";
import { Avatar, Wordmark } from "./Bits";

const linkClass = ({ isActive }) =>
  `text-sm no-underline transition-colors ${isActive ? "text-ink" : "text-muted hover:text-ink"}`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [anchor, setAnchor] = useState(null);
  const close = () => setAnchor(null);
  const go = (to) => () => {
    close();
    navigate(to);
  };

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-8">
            <Wordmark />
            <nav className="flex items-center gap-5">
              <NavLink to="/" end className={linkClass}>Browse</NavLink>
              <NavLink to="/liked" className={linkClass}>Liked</NavLink>
              {isAdmin(user) && <NavLink to="/admin" className={linkClass}>Manage</NavLink>}
            </nav>
          </div>

          <button
            onClick={(e) => setAnchor(e.currentTarget)}
            className="flex cursor-pointer items-center gap-2 rounded-full border-0 bg-transparent p-0"
            aria-label="Account menu"
          >
            <Avatar name={user.username} size={30} />
          </button>
        </div>
      </header>

      <Menu anchorEl={anchor} open={!!anchor} onClose={close} slotProps={{ paper: { sx: { minWidth: 190, mt: 1 } } }}>
        <div className="px-4 pb-2 pt-1.5">
          <div className="text-sm font-medium">{user.username}</div>
          <div className="text-xs text-muted">{user.email}</div>
        </div>
        <Divider />
        <MenuItem onClick={go(`/profile/${user._id}`)}>Profile</MenuItem>
        <MenuItem onClick={go("/settings")}>Settings</MenuItem>
        <Divider />
        <MenuItem
          onClick={() => {
            close();
            logout();
            navigate("/login");
          }}
        >
          Log out
        </MenuItem>
      </Menu>

      {!user.isEmailVerified && (
        <div className="border-b border-line bg-stone/60">
          <div className="mx-auto max-w-6xl px-5 py-2 text-[13px] text-muted sm:px-8">
            Your email isn't verified yet.{" "}
            <Link to={`/verify?email=${encodeURIComponent(user.email)}`} className="text-ink underline underline-offset-4">
              Verify now
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
