import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext/AuthContext";
import useAccount from "../../hooks/useAccount";
import { getRoleHome, getRoleLabel } from "../../utils/navLinks";
import AccountMenu from "../AccountMenu";
import Avatar from "../Avatar";
import Logo from "../Logo";
import RoleNav from "../RoleNav";
import "./style.css";

interface NavbarProps {
  variant?: "public" | "app";
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function Navbar({ variant = "public" }: NavbarProps) {
  const { isAuthenticated, role, logout } = useAuth();
  const { displayName, profilePath } = useAccount();
  const location = useLocation();
  const navigate = useNavigate();
  // the drawer stays open only on the route it was opened on, so navigation closes it
  const [drawerOpenAt, setDrawerOpenAt] = useState<string | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  const routeKey = location.pathname + location.hash;
  const drawerOpen = drawerOpenAt === routeKey;

  // lock page scroll and move focus into the drawer while it is open
  useEffect(() => {
    if (!drawerOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    drawerRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [drawerOpen]);

  function closeDrawer(returnFocus = true) {
    setDrawerOpenAt(null);
    if (returnFocus) toggleRef.current?.focus();
  }

  function handleLogout() {
    setDrawerOpenAt(null);
    logout();
    // defer navigation so react flushes auth state before the route change
    setTimeout(() => navigate("/login"), 0);
  }

  // scroll to a landing section, or go to the landing page first
  function goToSection(e: React.MouseEvent, id: string) {
    e.preventDefault();
    closeDrawer(false);
    if (location.pathname !== "/") {
      navigate(`/#${id}`);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ block: "start" });
  }

  // keep tab focus inside the drawer and close it on escape
  function handleDrawerKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") {
      e.stopPropagation();
      closeDrawer();
      return;
    }
    if (e.key !== "Tab" || !drawerRef.current) return;
    const items = Array.from(drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  return (
    <header className={`Navbar Navbar-${variant}`}>
      <div className={variant === "public" ? "container navbar-inner" : "navbar-inner"}>
        <Logo to="/" size={26} />

        {variant === "public" && (
          <nav className="nav-links" aria-label="Main">
            <NavLink to="/businesses" className="nav-link">
              Clinics
            </NavLink>
            <a
              href="/#how-it-works"
              className="nav-link"
              onClick={(e) => goToSection(e, "how-it-works")}
            >
              How it works
            </a>
          </nav>
        )}

        <div className="nav-end">
          <div className="nav-desktop">
            {variant === "public" && !isAuthenticated && (
              <>
                <NavLink to="/login" className="nav-link">
                  Sign in
                </NavLink>
                <Link to="/register" className="btn-secondary">
                  Create account
                </Link>
              </>
            )}
            {isAuthenticated && <AccountMenu dashboardLink={variant === "public"} />}
          </div>

          <div className="nav-mobile">
            <button
              ref={toggleRef}
              type="button"
              className="nav-menu-toggle"
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              aria-controls="nav-drawer"
              onClick={() => setDrawerOpenAt(routeKey)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {drawerOpen && (
        <div className="nav-drawer-root">
          <div className="nav-drawer-backdrop" onClick={() => closeDrawer()} aria-hidden="true" />
          <div
            id="nav-drawer"
            ref={drawerRef}
            className="nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            onKeyDown={handleDrawerKeyDown}
          >
            <div className="nav-drawer-header">
              <Logo to="/" blink="off" size={26} onClick={() => setDrawerOpenAt(null)} />
              <button
                type="button"
                className="nav-menu-toggle"
                aria-label="Close menu"
                onClick={() => closeDrawer()}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M6 6l12 12M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            {variant === "app" && isAuthenticated ? (
              <>
                <nav className="nav-drawer-links" aria-label={`${getRoleLabel(role)} navigation`}>
                  <RoleNav onNavigate={() => setDrawerOpenAt(null)} />
                </nav>
                <div className="nav-drawer-account">
                  <Link
                    to={profilePath}
                    className="nav-drawer-identity"
                    onClick={() => setDrawerOpenAt(null)}
                  >
                    <Avatar />
                    <span>
                      <span className="nav-drawer-name">{displayName}</span>
                      <span className="nav-drawer-role">{getRoleLabel(role)}</span>
                    </span>
                  </Link>
                  <button
                    type="button"
                    className="btn-secondary nav-drawer-btn"
                    onClick={handleLogout}
                  >
                    Sign out
                  </button>
                </div>
              </>
            ) : (
              <>
                <nav className="nav-drawer-links" aria-label="Main">
                  <NavLink
                    to="/businesses"
                    className="nav-drawer-link"
                    onClick={() => setDrawerOpenAt(null)}
                  >
                    Clinics
                  </NavLink>
                  <a
                    href="/#how-it-works"
                    className="nav-drawer-link"
                    onClick={(e) => goToSection(e, "how-it-works")}
                  >
                    How it works
                  </a>
                </nav>
                <div className="nav-drawer-account">
                  {isAuthenticated ? (
                    <>
                      <Link
                        to={getRoleHome(role)}
                        className="btn-primary nav-drawer-btn"
                        onClick={() => setDrawerOpenAt(null)}
                      >
                        Go to dashboard
                      </Link>
                      <button
                        type="button"
                        className="btn-secondary nav-drawer-btn"
                        onClick={handleLogout}
                      >
                        Sign out
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        className="btn-primary nav-drawer-btn"
                        onClick={() => setDrawerOpenAt(null)}
                      >
                        Sign in
                      </Link>
                      <Link
                        to="/register"
                        className="btn-secondary nav-drawer-btn"
                        onClick={() => setDrawerOpenAt(null)}
                      >
                        Create account
                      </Link>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
