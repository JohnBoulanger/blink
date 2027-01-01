import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import api from "../../../utils/api";
import Pagination from "../../../components/Pagination";
import LoadingSpinner from "../../../components/LoadingSpinner";
import PageHeader from "../../../components/PageHeader";
import JobTabs from "../../../components/JobTabs";
import StatusBadge from "../../../components/StatusBadge";
import { formatDay } from "../../../utils/format";

interface Candidate {
  id: number;
  first_name: string;
  last_name: string;
  invited: boolean;
}

export default function BusinessCandidates() {
  const { jobId } = useParams();
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // per-candidate invite loading/error
  const [inviteLoading, setInviteLoading] = useState<number | null>(null);
  const [inviteError, setInviteError] = useState<Record<number, string>>({});
  // role and date for the page bar; optional, so a failure leaves them out
  const [positionName, setPositionName] = useState("");
  const [startTime, setStartTime] = useState("");
  const limit = 20;

  useEffect(() => {
    api
      .get(`/jobs/${jobId}`)
      .then((res) => {
        setPositionName(res.data.position_type?.name ?? "");
        setStartTime(res.data.start_time ?? "");
      })
      .catch(() => undefined);
  }, [jobId]);

  useEffect(() => {
    async function fetchCandidates() {
      setLoading(true);
      setError("");
      try {
        const res = await api.get(`/jobs/${jobId}/candidates`, {
          params: { page, limit },
        });
        setCandidates(res.data.results);
        setCount(res.data.count);
      } catch (err) {
        setError(
          axios.isAxiosError(err)
            ? err.response?.data?.error || "Failed to load candidates."
            : "Failed to load candidates."
        );
      } finally {
        setLoading(false);
      }
    }
    fetchCandidates();
  }, [jobId, page]);

  // toggle invite or withdraw directly from the list
  async function handleInvite(userId: number, currentlyInvited: boolean) {
    setInviteLoading(userId);
    setInviteError((prev) => ({ ...prev, [userId]: "" }));
    try {
      await api.patch(`/jobs/${jobId}/candidates/${userId}/interested`, {
        interested: !currentlyInvited,
      });
      setCandidates((prev) =>
        prev.map((c) => (c.id === userId ? { ...c, invited: !currentlyInvited } : c))
      );
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? err.response?.data?.error || "Action failed."
        : "Action failed.";
      setInviteError((prev) => ({ ...prev, [userId]: msg }));
    } finally {
      setInviteLoading(null);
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
  } else if (candidates.length === 0) {
    body = (
      <div className="empty-state">
        <p className="empty-state-title">No candidates right now</p>
        <p>
          People show up here once they are approved for this role and have marked themselves
          available.
        </p>
      </div>
    );
  } else {
    body = (
      <>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Available and approved for this role</th>
                <th scope="col">
                  <span className="visually-hidden">Invitation</span>
                </th>
                <th scope="col">
                  <span className="visually-hidden">Action</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {candidates.map((c) => (
                <tr key={c.id}>
                  <td className="cell-primary">
                    <Link
                      to={`/business/jobs/${jobId}/candidates/${c.id}`}
                      className="row-title-link"
                    >
                      {c.first_name} {c.last_name}
                    </Link>
                    {inviteError[c.id] && (
                      <p className="field-error" role="alert">
                        {inviteError[c.id]}
                      </p>
                    )}
                  </td>
                  <td>{c.invited && <StatusBadge tone="pending">Invited</StatusBadge>}</td>
                  <td className="cell-actions">
                    <button
                      type="button"
                      className="text-link"
                      onClick={() => handleInvite(c.id, c.invited)}
                      disabled={inviteLoading === c.id}
                      aria-label={`${c.invited ? "Withdraw invitation for" : "Invite"} ${c.first_name} ${c.last_name}`}
                    >
                      {inviteLoading === c.id ? "Saving…" : c.invited ? "Withdraw" : "Invite"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </>
    );
  }

  return (
    <div className="BusinessCandidates">
      <PageHeader
        title={positionName || "Shift"}
        crumbs={[{ to: "/business/jobs", label: "Your shifts" }]}
        meta={startTime && formatDay(startTime)}
      />

      <JobTabs jobId={jobId ?? ""} />

      {body}
    </div>
  );
}
