import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext/AuthContext";
import useAccount from "../../hooks/useAccount";
import { getRoleHome, getRoleLabel } from "../../utils/navLinks";
import Avatar from "../Avatar";
import "./style.css";

interface AccountMenuProps {
  // the public bar opens its menu downwards, the sidebar opens it upwards
  placement?: "down" | "up";
  // a link back into the app, for the public pages
  dashboardLink?: boolean;
}

export default function AccountMenu({
  placement = "down",
  dashboardLink = false,
}: AccountMenuProps) {
  const { role, logout } = useAuth();
  const { displayName, profilePath } = useAccount();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // close on an outside click
  useEffect(() => {
    if (!open) return;
    function handlePointer(e: PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", handlePointer);
    return () => document.removeEventListener("pointerdown", handlePointer);
  }, [open]);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key !== "Escape" || !open) return;
    e.stopPropagation();
    setOpen(false);
    triggerRef.current?.focus();
  }

  function handleLogout() {
    setOpen(false);
    logout();
    // defer navigation so react flushes auth state before the route change
    setTimeout(() => navigate("/login"), 0);
  }

  return (
    <div className={`AccountMenu AccountMenu-${placement}`} ref={rootRef} onKeyDown={handleKeyDown}>
      <button
        ref={triggerRef}
        type="button"
        className="account-trigger"
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls="account-menu-list"
        onClick={() => setOpen((v) => !v)}
      >
        <Avatar />
        <span className="account-name">{displayName}</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M8 10l4-4 4 4M8 14l4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {open && (
        <div id="account-menu-list" className="account-menu-list">
          <p className="account-role">Signed in as {getRoleLabel(role).toLowerCase()}</p>
          {dashboardLink && (
            <Link to={getRoleHome(role)} className="account-item" onClick={() => setOpen(false)}>
              Dashboard
            </Link>
          )}
          {role !== "admin" && (
            <Link to={profilePath} className="account-item" onClick={() => setOpen(false)}>
              Profile
            </Link>
          )}
          <button type="button" className="account-item" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
