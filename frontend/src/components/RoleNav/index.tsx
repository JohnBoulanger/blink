import { NavLink } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext/AuthContext";
import { useNegotiation } from "../../contexts/NegotiationContext/NegotiationContext";
import { getRoleLinks } from "../../utils/navLinks";
import "./style.css";

// the role's links, shared by the sidebar and the phone drawer
export default function RoleNav({ onNavigate }: { onNavigate?: () => void }) {
  const { role } = useAuth();
  const { hasActiveNeg } = useNegotiation();

  return (
    <ul className="RoleNav">
      {getRoleLinks(role).map((link) => (
        <li key={link.to}>
          <NavLink to={link.to} end={link.end} className="role-link" onClick={onNavigate}>
            {link.label}
            {link.negotiation && hasActiveNeg && (
              <span className="role-live">
                <span className="role-live-dot" aria-hidden="true" />
                Live
                <span className="visually-hidden"> negotiation in progress</span>
              </span>
            )}
          </NavLink>
        </li>
      ))}
    </ul>
  );
}
