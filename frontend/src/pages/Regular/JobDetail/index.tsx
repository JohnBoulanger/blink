import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import api from "../../../utils/api";
import { useNegotiation } from "../../../contexts/NegotiationContext/NegotiationContext";
import { getClinicDirectory, hasLocation, type ClinicSummary } from "../../../utils/clinics";
import {
  formatClockRange,
  formatDay,
  formatDuration,
  formatLongDay,
  formatRate,
} from "../../../utils/format";
import LoadingSpinner from "../../../components/LoadingSpinner";
import PageHeader from "../../../components/PageHeader";
import ClinicPhoto from "../../../components/ClinicPhoto";
import ClinicMap from "../../../components/ClinicMap";
import StatusBadge from "../../../components/StatusBadge";
import { JOB_STATUS, getStatus } from "../../../utils/status";
import "./style.css";

interface JobDetail {
  id: number;
  status: string;
  position_type: { id: number; name: string };
  business: { id: number; business_name: string; verified?: boolean };
  note?: string;
  salary_min: number;
  salary_max: number;
  start_time: string;
  end_time: string;
}

const CRUMBS = [{ to: "/jobs", label: "Find shifts" }];

// the api hides a shift's full record from people without the credential for it,
// so this falls back to the public fields
async function fetchPublicJob(jobId: string): Promise<JobDetail | null> {
  const res = await api.get("/jobs/public");
  const match = (res.data.results as JobDetail[]).find((job) => job.id === Number(jobId));
  return match ? { ...match, status: "open" } : null;
}

export default function JobDetail() {
  const { jobId } = useParams();
  const { hasActiveNeg } = useNegotiation();
  const [job, setJob] = useState<JobDetail | null>(null);
  // the user lacks an approved credential for this role
  const [locked, setLocked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // null = unknown/not expressed, true = interested, false = withdrawn
  const [interested, setInterested] = useState<boolean | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [clinic, setClinic] = useState<ClinicSummary | undefined>(undefined);

  // fetch job and seed interest state from server in parallel
  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError("");
      setLocked(false);
      try {
        const [jobRes, interestsRes] = await Promise.all([
          api.get(`/jobs/${jobId}`),
          api.get("/users/me/interests?limit=200"),
        ]);
        setJob(jobRes.data);
        // check if this job appears in the user's interest list
        const match = (interestsRes.data.results ?? []).find(
          (i: { job: { id: number } }) => i.job.id === Number(jobId)
        );
        // only set to true if found; otherwise leave as null (show express-interest)
        if (match) setInterested(true);
      } catch (err) {
        const status = axios.isAxiosError(err) ? err.response?.status : undefined;
        if (status === 403) {
          const publicJob = await fetchPublicJob(jobId!).catch(() => null);
          setJob(publicJob);
          setLocked(true);
          if (!publicJob) setError("This shift is for people with an approved credential.");
        } else {
          setError(status === 404 ? "This shift no longer exists." : "The shift did not load.");
        }
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [jobId]);

  // address and map come from the public clinic list; both are optional
  const businessId = job?.business.id;
  useEffect(() => {
    if (businessId === undefined) return;
    let cancelled = false;
    getClinicDirectory()
      .then((map) => {
        if (!cancelled) setClinic(map.get(businessId));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [businessId]);

  // toggle interest — drive state from server response
  async function handleInterest(value: boolean) {
    setActionLoading(true);
    setActionError("");
    try {
      const res = await api.patch(`/jobs/${jobId}/interested`, { interested: value });
      // use server-confirmed value rather than local optimism
      setInterested(res.data.candidate?.interested ?? value);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        if (status === 409) {
          setActionError("You are in a negotiation already. Finish that one first.");
        } else {
          setActionError(err.response?.data?.error || "Action failed.");
        }
      } else {
        setActionError("Action failed.");
      }
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) return <LoadingSpinner />;
  if (error) {
    return (
      <div className="JobDetail">
        <PageHeader title="Shift" crumbs={CRUMBS} />
        <p className="error-message">{error}</p>
      </div>
    );
  }
  if (!job) return null;

  const isOpen = job.status === "open";
  const canApply = isOpen && !locked;
  const status = getStatus(JOB_STATUS, job.status);
  const rate = formatRate(job.salary_min, job.salary_max);
  const duration = formatDuration(job.start_time, job.end_time);
  const located = hasLocation(clinic) ? clinic : null;

  // the one action, shared by the side rail and the phone bottom bar
  const action = locked ? (
    <Link to="/position-types" className="btn-primary jd-action">
      Request this credential
    </Link>
  ) : isOpen ? (
    <>
      {interested === null && (
        <button
          className="btn-primary jd-action"
          onClick={() => handleInterest(true)}
          disabled={actionLoading}
        >
          {actionLoading && <span className="btn-spinner" aria-hidden="true" />}
          {actionLoading ? "Submitting…" : "I'm interested"}
        </button>
      )}
      {interested === true && (
        <button
          className="btn-secondary jd-action"
          onClick={() => handleInterest(false)}
          disabled={actionLoading}
        >
          {actionLoading && <span className="btn-spinner" aria-hidden="true" />}
          {actionLoading ? "Withdrawing…" : "Withdraw interest"}
        </button>
      )}
    </>
  ) : null;

  const interestStatus =
    interested === true ? (
      <StatusBadge tone="success">You are interested</StatusBadge>
    ) : interested === false ? (
      <StatusBadge tone="ended">You withdrew</StatusBadge>
    ) : null;

  const errorLine = actionError ? (
    <p className="jd-error" role="alert">
      {actionError}
    </p>
  ) : null;

  const negotiationLink = hasActiveNeg ? (
    <Link to="/negotiations/me" className="text-link">
      Open your negotiation
    </Link>
  ) : null;

  return (
    <div className="JobDetail">
      <PageHeader
        title={job.position_type.name}
        crumbs={CRUMBS}
        meta={!isOpen && <StatusBadge tone={status.tone}>{status.label}</StatusBadge>}
      />

      <div className="split">
        <div className="split-main">
          <Link to={`/businesses/${job.business.id}`} className="jd-clinic">
            <ClinicPhoto
              businessId={job.business.id}
              businessName={job.business.business_name}
              className="jd-clinic-photo"
            />
            <span className="jd-clinic-text">
              <span className="jd-clinic-name">{job.business.business_name}</span>
              {clinic?.postal_address && (
                <span className="jd-clinic-address">{clinic.postal_address}</span>
              )}
              {job.business.verified && (
                <span className="jd-clinic-address">Verified by a Blink admin</span>
              )}
            </span>
          </Link>

          {job.note && (
            <section className="record-section" aria-labelledby="jd-note-title">
              <h2 id="jd-note-title">From the clinic</h2>
              <p className="record-text">{job.note}</p>
            </section>
          )}

          <section className="record-section" aria-labelledby="jd-req-title">
            <h2 id="jd-req-title">What you need</h2>
            <p>
              An approved {job.position_type.name} credential.{" "}
              {locked
                ? "You do not have one yet. Send yours in and an admin will review it."
                : "Yours is approved."}
            </p>
          </section>

          {located && (
            <section className="record-section" aria-labelledby="jd-map-title">
              <h2 id="jd-map-title">Where</h2>
              <ClinicMap
                pins={[
                  {
                    id: located.id,
                    lat: located.location.lat,
                    lon: located.location.lon,
                    title: located.business_name,
                    card: {
                      businessId: located.id,
                      businessName: located.business_name,
                      lines: [located.postal_address],
                      to: `/businesses/${located.id}`,
                      linkLabel: "View clinic",
                    },
                  },
                ]}
                variant="dot"
                label={`Map of ${located.business_name}`}
                touchPan={false}
                className="jd-map-frame"
              />
            </section>
          )}
        </div>

        <aside className="split-rail" aria-label="Hours, rate and interest">
          <div className="split-rail-inner">
            <dl className="jd-facts">
              <div>
                <dt>Day</dt>
                <dd>{formatLongDay(job.start_time)}</dd>
              </div>
              <div>
                <dt>Hours</dt>
                <dd>
                  {formatClockRange(job.start_time, job.end_time)}
                  {duration && <span className="jd-facts-aside">{duration}</span>}
                </dd>
              </div>
              <div>
                <dt>Rate</dt>
                <dd className="tabular">{rate} an hour</dd>
              </div>
            </dl>
            <div className="jd-apply">
              {errorLine}
              {interestStatus}
              {action}
              {canApply && interested === null && (
                <p className="jd-hint">
                  If the clinic is interested too, either of you can open a 15-minute negotiation.
                </p>
              )}
              {negotiationLink}
            </div>
          </div>
        </aside>
      </div>

      {/* phones: the action stays in reach at the bottom */}
      {isOpen && (
        <div className="jd-bar" aria-label="Rate and interest" role="region">
          {errorLine}
          <div className="jd-bar-row">
            <div className="jd-bar-info">
              <p className="tabular">{rate} an hour</p>
              {interestStatus ?? (
                <p className="jd-bar-when">
                  {formatDay(job.start_time)}
                  {duration && `, ${duration}`}
                </p>
              )}
            </div>
            {action}
          </div>
          {negotiationLink}
        </div>
      )}
    </div>
  );
}
