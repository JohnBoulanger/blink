import { Fragment } from "react";
import { Link } from "react-router-dom";
import "./style.css";

interface PageHeaderProps {
  title: string;
  // parent pages, outermost first
  crumbs?: { to: string; label: string }[];
  // a count, a date or a status beside the title
  meta?: React.ReactNode;
  actions?: React.ReactNode;
}

// the thin bar at the top of every signed-in page
export default function PageHeader({ title, crumbs = [], meta, actions }: PageHeaderProps) {
  return (
    <header className="PageHeader">
      <div className="ph-lead">
        {crumbs.length > 0 && (
          <nav className="ph-crumbs" aria-label="Breadcrumb">
            {crumbs.map((crumb) => (
              <Fragment key={crumb.to}>
                <Link to={crumb.to} className="ph-crumb">
                  {crumb.label}
                </Link>
                <span className="ph-slash" aria-hidden="true">
                  /
                </span>
              </Fragment>
            ))}
          </nav>
        )}
        <h1>{title}</h1>
        {meta && (
          <span className="ph-meta" aria-live="polite">
            {meta}
          </span>
        )}
      </div>
      {actions && <div className="ph-actions">{actions}</div>}
    </header>
  );
}
