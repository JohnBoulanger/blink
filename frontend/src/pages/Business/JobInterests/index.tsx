import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import api from "../../../utils/api";
import Pagination from "../../../components/Pagination";
import LoadingSpinner from "../../../components/LoadingSpinner";
import PageHeader from "../../../components/PageHeader";
import JobTabs from "../../../components/JobTabs";
import NegotiationBanner from "../../../components/NegotiationBanner";
import StatusBadge from "../../../components/StatusBadge";
import { useNegotiation } from "../../../contexts/NegotiationContext/NegotiationContext";
import { formatDay } from "../../../utils/format";

interface InterestRow {
  interest_id: number;
  mutual: boolean;
  user: { id: number; first_name: string; last_name: string };
}

export default function BusinessJobInterests() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { hasActiveNeg, setHasActiveNeg } = useNegotiation();

  const [interests, setInterests] = useState<InterestRow[]>([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // job status — needed to block negotiation start on filled/expired/cancelled jobs
  const [jobStatus, setJobStatus] = useState<string | null>(null);
  const [positionName, setPositionName] = useState("");
  const [startTime, setStartTime] = useState("");

  // per-row negotiation start loading/error
  const [negLoading, setNegLoading] = useState<number | null>(null);
  const [negError, setNegError] = useState<Record<number, string>>({});

  const limit = 20;

  // fetch job status once so we can block negotiation start when the job isn't open
  useEffect(() => {
    api
      .get(`/jobs/${jobId}`)
      .then((res) => {
        setJobStatus(res.data.status);
        setPositionName(res.data.position_type?.name ?? "");
        setStartTime(res.data.start_time ?? "");
      })
      .catch(() => {});
  }, [jobId]);

  useEffect(() => {
    async function fetchInterests() {
      setLoading(true);
      setError("");
      try {
        const res = await api.get(`/jobs/${jobId}/interests`, {
          params: { page, limit },
        });
        setInterests(res.data.results);
        setCount(res.data.count);
      } catch {
        setError("Failed to load interests.");
      } finally {
        setLoading(false);
      }
    }
    fetchInterests();
  }, [jobId, page]);

  // start a negotiation from a mutual interest
  async function handleStartNeg(interestId: number) {
    setNegLoading(interestId);
    setNegError((prev) => ({ ...prev, [interestId]: "" }));
    try {
      await api.post("/negotiations", { interest_id: interestId });
      setHasActiveNeg(true);
      navigate("/business/negotiations/me");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        if (status === 409) {
          // already exists — navigate there
          setHasActiveNeg(true);
          navigate("/business/negotiations/me");
        } else {
          const msg = err.response?.data?.error || "Failed to start negotiation.";
          setNegError((prev) => ({ ...prev, [interestId]: msg }));
        }
      } else {
        setNegError((prev) => ({ ...prev, [interestId]: "Failed to start negotiation." }));
      }
    } finally {
      setNegLoading(null);
    }
  }

  const totalPages = Math.ceil(count / limit);

  let body: React.ReactNode;
  if (loading) {
    body = <LoadingSpinner />;
  } else if (error) {
    body = (
      <p className="error-message" role="alert">
        {error}
      </p>
    );
  } else if (interests.length === 0) {
    body = (
      <div className="empty-state">
        <p className="empty-state-title">No one is interested yet</p>
        <p>You can invite people from the candidates list.</p>
        <Link to={`/business/jobs/${jobId}/candidates`} className="btn-secondary">
          See candidates
        </Link>
      </div>
    );
  } else {
    body = (
      <>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Status</th>
                <th scope="col">
                  <span className="visually-hidden">Action</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {interests.map((row) => {
                const name = `${row.user.first_name} ${row.user.last_name}`;
                const profile = `/business/jobs/${jobId}/candidates/${row.user.id}`;
                return (
                  <tr key={row.interest_id}>
                    <td className="cell-primary">
                      <Link to={profile} className="row-title-link">
                        {name}
                      </Link>
                      {negError[row.interest_id] && (
                        <p className="field-error" role="alert">
                          {negError[row.interest_id]}
                        </p>
                      )}
                    </td>
                    <td>
                      {/* mutual = both parties interested, so a negotiation can start */}
                      {row.mutual && jobStatus === "filled" ? (
                        <StatusBadge tone="success">Shift filled</StatusBadge>
                      ) : row.mutual ? (
                        <StatusBadge tone="success">Both interested</StatusBadge>
                      ) : (
                        <StatusBadge tone="pending">Waiting for your invite</StatusBadge>
                      )}
                    </td>
                    <td className="cell-actions">
                      {/* only open shifts can be negotiated, one at a time */}
                      {row.mutual && !hasActiveNeg && jobStatus === "open" && (
                        <button
                          type="button"
                          className="text-link"
                          onClick={() => handleStartNeg(row.interest_id)}
                          disabled={negLoading === row.interest_id}
                          aria-label={`Start negotiation with ${name}`}
                        >
                          {negLoading === row.interest_id ? "Starting…" : "Negotiate"}
                        </button>
                      )}
                      {!row.mutual && jobStatus === "open" && (
                        <Link to={profile} className="text-link">
                          Review
                        </Link>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </>
    );
  }

  return (
    <div className="BusinessJobInterests">
      <PageHeader
        title={positionName || "Shift"}
        crumbs={[{ to: "/business/jobs", label: "Your shifts" }]}
        meta={startTime && formatDay(startTime)}
      />

      <JobTabs jobId={jobId ?? ""} />

      {hasActiveNeg && (
        <NegotiationBanner
          to="/business/negotiations/me"
          text="Finish this one before you start another."
        />
      )}

      {body}
    </div>
  );
}
