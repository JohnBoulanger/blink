import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import api from "../../../utils/api";
import { useNegotiation } from "../../../contexts/NegotiationContext/NegotiationContext";
import { formatClockRange, formatDay, formatRate } from "../../../utils/format";
import PageHeader from "../../../components/PageHeader";
import LoadingSpinner from "../../../components/LoadingSpinner";
import StatusBadge from "../../../components/StatusBadge";
import NegotiationBanner from "../../../components/NegotiationBanner";
import { JOB_STATUS, getStatus } from "../../../utils/status";

// shared job row shape
interface JobEntry {
  id: number;
  status: string;
  position_type: { id: number; name: string };
  business: { id: number; business_name: string };
  salary_min: number;
  salary_max: number;
  start_time: string;
  end_time: string;
}

interface Interest {
  interest_id: number;
  mutual: boolean;
  job: JobEntry;
}

type Tab = "interests" | "invitations" | "confirmed";

const PAST = ["filled", "completed", "cancelled"];
const FETCH_LIMIT = 200;

// job status shown as a mark and a label
function JobStatus({ status }: { status: string }) {
  const s = getStatus(JOB_STATUS, status);
  return <StatusBadge tone={s.tone}>{s.label}</StatusBadge>;
}

interface Row {
  key: number;
  job: JobEntry;
  status: React.ReactNode;
  action?: React.ReactNode;
}

function ShiftTable({ rows }: { rows: Row[] }) {
  return (
    <div className="table-wrap">
      <table className="table table-stack">
        <thead>
          <tr>
            <th scope="col">Role</th>
            <th scope="col">Clinic</th>
            <th scope="col">When</th>
            <th scope="col">Rate</th>
            <th scope="col">Status</th>
            <th scope="col">
              <span className="visually-hidden">Action</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ key, job, status, action }) => (
            <tr key={key}>
              <td className="cell-primary">
                <Link to={`/jobs/${job.id}`} className="row-title-link">
                  {job.position_type.name}
                </Link>
              </td>
              <td data-label="Clinic">{job.business.business_name}</td>
              <td data-label="When">
                {formatDay(job.start_time)}, {formatClockRange(job.start_time, job.end_time)}
              </td>
              <td data-label="Rate" className="tabular">
                {formatRate(job.salary_min, job.salary_max)}/hr
              </td>
              <td data-label="Status">{status}</td>
              <td className="cell-actions">{action}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EmptyState({
  title,
  text,
  to,
  action,
}: {
  title: string;
  text: string;
  to: string;
  action: string;
}) {
  return (
    <div className="empty-state">
      <p className="empty-state-title">{title}</p>
      <p>{text}</p>
      <Link to={to} className="btn-secondary">
        {action}
      </Link>
    </div>
  );
}

export default function MyJobs() {
  const navigate = useNavigate();
  const { hasActiveNeg, setHasActiveNeg } = useNegotiation();
  const [tab, setTab] = useState<Tab>("interests");
  const [interests, setInterests] = useState<Interest[]>([]);
  const [invitations, setInvitations] = useState<JobEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [startingId, setStartingId] = useState<number | null>(null);

  // both lists load together, so every tab can show its count
  useEffect(() => {
    let cancelled = false;
    const params = { page: 1, limit: FETCH_LIMIT };
    Promise.all([
      api.get("/users/me/interests", { params }),
      api.get("/users/me/invitations", { params }),
    ])
      .then(([interestsRes, invitationsRes]) => {
        if (cancelled) return;
        setInterests(interestsRes.data.results);
        setInvitations(invitationsRes.data.results);
      })
      .catch(() => {
        if (!cancelled) setError("Your shifts did not load. Refresh the page to try again.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // start negotiation from a mutual interest
  async function handleStartNegotiation(interestId: number) {
    setStartingId(interestId);
    setError("");
    try {
      await api.post("/negotiations", { interest_id: interestId });
      setHasActiveNeg(true);
      navigate("/negotiations/me");
    } catch (err) {
      // 409 = negotiation already exists, just navigate there
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        setHasActiveNeg(true);
        navigate("/negotiations/me");
      } else {
        setError(
          (axios.isAxiosError(err) && err.response?.data?.error) ||
            "The negotiation did not start. Try again."
        );
      }
    } finally {
      setStartingId(null);
    }
  }

  const current = interests.filter((i) => i.job.status === "open");
  const past = interests.filter((i) => PAST.includes(i.job.status));

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: "interests", label: "Interested", count: current.length },
    { id: "invitations", label: "Invitations", count: invitations.length },
    { id: "confirmed", label: "Booked and past", count: past.length },
  ];

  const rows: Record<Tab, Row[]> = {
    interests: current.map((item) => ({
      key: item.interest_id,
      job: item.job,
      status: item.mutual ? (
        <StatusBadge tone="success">Both interested</StatusBadge>
      ) : (
        <StatusBadge tone="pending">Waiting for the clinic</StatusBadge>
      ),
      // one negotiation at a time, so the banner takes over while one is open
      action: item.mutual && !hasActiveNeg && (
        <button
          type="button"
          className="text-link"
          onClick={() => handleStartNegotiation(item.interest_id)}
          disabled={startingId !== null}
        >
          {startingId === item.interest_id ? "Starting…" : "Negotiate"}
        </button>
      ),
    })),
    invitations: invitations.map((job) => ({
      key: job.id,
      job,
      status: <StatusBadge tone="pending">Waiting for you</StatusBadge>,
      action: (
        <Link to={`/jobs/${job.id}`} className="text-link">
          Respond
        </Link>
      ),
    })),
    confirmed: past.map((item) => ({
      key: item.interest_id,
      job: item.job,
      status: <JobStatus status={item.job.status} />,
    })),
  };

  const empty: Record<Tab, React.ReactNode> = {
    interests: (
      <EmptyState
        title="Nothing here yet"
        text="Open a shift and press I'm interested. It waits here while the clinic decides."
        to="/jobs"
        action="Find shifts"
      />
    ),
    invitations: (
      <EmptyState
        title="No invitations"
        text="Clinics can invite you once you have an approved credential and are marked available."
        to="/profile"
        action="Check your profile"
      />
    ),
    confirmed: (
      <EmptyState
        title="No booked shifts"
        text="Shifts you agree on with a clinic are kept here."
        to="/jobs"
        action="Find shifts"
      />
    ),
  };

  return (
    <div className="MyJobs">
      <PageHeader title="My shifts" />

      {hasActiveNeg && (
        <NegotiationBanner to="/negotiations/me" text="A clinic is waiting for your answer." />
      )}

      <div className="tabs" role="tablist" aria-label="My shifts">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={tab === t.id ? "tab active" : "tab"}
            onClick={() => setTab(t.id)}
          >
            {t.label}
            {t.count > 0 && <span className="tab-count tabular">{t.count}</span>}
          </button>
        ))}
      </div>

      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}

      <div role="tabpanel" aria-label={tabs.find((t) => t.id === tab)?.label}>
        {loading ? (
          <LoadingSpinner />
        ) : rows[tab].length > 0 ? (
          <ShiftTable rows={rows[tab]} />
        ) : (
          !error && empty[tab]
        )}
      </div>
    </div>
  );
}
