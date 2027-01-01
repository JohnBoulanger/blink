import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import api from "../../../utils/api";
import LoadingSpinner from "../../../components/LoadingSpinner";
import PageHeader from "../../../components/PageHeader";
import StatusBadge from "../../../components/StatusBadge";
import { formatClockRange, formatLongDay } from "../../../utils/format";
import "./style.css";

interface CandidateDetail {
  user: {
    id: number;
    first_name: string;
    last_name: string;
    avatar: string | null;
    resume: string | null;
    biography: string | null;
    // only present when the user is the filled worker
    email?: string;
    phone_number?: string;
    qualification: {
      id: number;
      position_type_id: number;
      document: string | null;
      note: string | null;
      updatedAt: string;
    };
  };
  job: {
    id: number;
    status: string;
    position_type: { id: number; name: string; description: string };
    start_time: string;
    end_time: string;
  };
}

export default function BusinessCandidateDetail() {
  const { jobId, userId } = useParams();
  const [data, setData] = useState<CandidateDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // whether the business has already invited this candidate
  const [invited, setInvited] = useState(false);
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteError, setInviteError] = useState("");

  const backendUrl = import.meta.env.VITE_BACKEND_URL || "";

  useEffect(() => {
    async function load() {
      try {
        // fetch candidate detail; separately fetch candidates list to get invited flag
        // the candidates list may fail (e.g. job not open) — that's fine, invited defaults false
        const detailRes = await api.get(`/jobs/${jobId}/candidates/${userId}`);
        setData(detailRes.data);

        // best-effort: resolve invited state from list endpoint (not in detail response)
        api
          .get(`/jobs/${jobId}/candidates`, { params: { limit: 200 } })
          .then((candidatesRes) => {
            const match = (candidatesRes.data.results ?? []).find(
              (c: { id: number; invited: boolean }) => c.id === Number(userId)
            );
            if (match) setInvited(match.invited);
          })
          .catch(() => {
            // silently ignore — invited state stays false
          });
      } catch (err) {
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          setError("Candidate not found.");
        } else if (axios.isAxiosError(err) && err.response?.status === 403) {
          setError(
            err.response?.data?.error ||
              "You can't see this profile. The shift may no longer be open."
          );
        } else {
          setError("Failed to load candidate.");
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [jobId, userId]);

  async function handleInvite(value: boolean) {
    setInviteLoading(true);
    setInviteError("");
    try {
      await api.patch(`/jobs/${jobId}/candidates/${userId}/interested`, { interested: value });
      setInvited(value);
    } catch (err) {
      setInviteError(
        axios.isAxiosError(err) ? err.response?.data?.error || "Action failed." : "Action failed."
      );
    } finally {
      setInviteLoading(false);
    }
  }

  const backTo = `/business/jobs/${jobId}/candidates`;

  if (loading) return <LoadingSpinner />;
  if (error) {
    return (
      <div className="BusinessCandidateDetail">
        <PageHeader title="Candidate" crumbs={[{ to: backTo, label: "Candidates" }]} />
        <p className="error-message" role="alert">
          {error}
        </p>
      </div>
    );
  }
  if (!data) return null;

  const { user, job } = data;
  const initials = `${user.first_name?.[0] ?? ""}${user.last_name?.[0] ?? ""}`.toUpperCase();
  const fullName = `${user.first_name} ${user.last_name}`;

  return (
    <div className="BusinessCandidateDetail">
      <PageHeader
        title={fullName}
        crumbs={[
          { to: `/business/jobs/${jobId}`, label: job.position_type.name },
          { to: backTo, label: "Candidates" },
        ]}
      />

      <div className="split">
        <div className="split-main">
          <div className="bcd-identity">
            {user.avatar ? (
              <img src={`${backendUrl}${user.avatar}`} alt="" className="bcd-avatar" />
            ) : (
              <span className="bcd-avatar bcd-avatar-initials" aria-hidden="true">
                {initials}
              </span>
            )}
            <div>
              <p className="bcd-name">{fullName}</p>
              <StatusBadge tone="success">Approved for {job.position_type.name}</StatusBadge>
            </div>
          </div>

          <section className="record-section" aria-labelledby="bcd-about-title">
            <h2 id="bcd-about-title">About</h2>
            <p className="record-text">{user.biography || "Nothing added yet."}</p>
          </section>

          <section className="record-section" aria-labelledby="bcd-docs-title">
            <h2 id="bcd-docs-title">Documents</h2>
            <ul className="bcd-docs">
              {user.qualification.document ? (
                <li>
                  <a
                    href={`${backendUrl}${user.qualification.document}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {job.position_type.name} credential (PDF)
                  </a>
                  {user.qualification.note && (
                    <p className="bcd-qual-note">{user.qualification.note}</p>
                  )}
                </li>
              ) : (
                <li className="bcd-muted">No credential file</li>
              )}
              {user.resume ? (
                <li>
                  <a href={`${backendUrl}${user.resume}`} target="_blank" rel="noreferrer">
                    Resume (PDF)
                  </a>
                </li>
              ) : (
                <li className="bcd-muted">No resume</li>
              )}
            </ul>
          </section>

          {/* contact info is only sent when this person filled the shift */}
          {(user.email || user.phone_number) && (
            <section className="record-section" aria-labelledby="bcd-contact-title">
              <h2 id="bcd-contact-title">Contact</h2>
              {user.email && <p>{user.email}</p>}
              {user.phone_number && <p>{user.phone_number}</p>}
            </section>
          )}
        </div>

        <aside className="split-rail" aria-label="Shift and invitation">
          <div className="split-rail-inner">
            <div>
              <h2 className="rail-title">The shift</h2>
              <p>{job.position_type.name}</p>
              <p>{formatLongDay(job.start_time)}</p>
              <p>{formatClockRange(job.start_time, job.end_time)}</p>
            </div>

            {job.status === "open" ? (
              <div className="bcd-invite">
                {inviteError && (
                  <p className="bcd-error" role="alert">
                    {inviteError}
                  </p>
                )}
                {invited ? (
                  <>
                    <StatusBadge tone="pending">Invited</StatusBadge>
                    <button
                      type="button"
                      className="btn-secondary bcd-invite-btn"
                      onClick={() => handleInvite(false)}
                      disabled={inviteLoading}
                    >
                      {inviteLoading ? "Withdrawing…" : "Withdraw"}
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="btn-primary bcd-invite-btn"
                      onClick={() => handleInvite(true)}
                      disabled={inviteLoading}
                    >
                      {inviteLoading && <span className="btn-spinner" aria-hidden="true" />}
                      {inviteLoading ? "Sending…" : "Invite"}
                    </button>
                    <p className="bcd-hint">
                      If {user.first_name} is interested too, either of you can open a 15-minute
                      negotiation.
                    </p>
                  </>
                )}
              </div>
            ) : (
              <p className="bcd-hint">
                This shift is no longer open, so you can&apos;t invite people to it.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
