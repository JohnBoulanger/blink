import { Outlet } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext/AuthContext";
import { getRoleLabel } from "../../utils/navLinks";
import AccountMenu from "../AccountMenu";
import Logo from "../Logo";
import Navbar from "../Navbar";
import RoleNav from "../RoleNav";
import "./style.css";

export default function DashboardLayout() {
  const { role } = useAuth();

  return (
    <div className="DashboardLayout">
      {/* phones only; wider screens use the sidebar */}
      <Navbar variant="app" />
      <aside className="dashboard-sidebar">
        <Logo to="/" size={24} />
        <nav className="sidebar-nav" aria-label={`${getRoleLabel(role)} navigation`}>
          <RoleNav />
        </nav>
        <AccountMenu placement="up" />
      </aside>
      <main className="dashboard-main">
        <Outlet />
      </main>
    </div>
  );
}
