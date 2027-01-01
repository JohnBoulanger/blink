import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import api from "../../../utils/api";
import useDebounce from "../../../hooks/useDebounce";
import Pagination from "../../../components/Pagination";
import StatusBadge from "../../../components/StatusBadge";
import PageHeader from "../../../components/PageHeader";
import LoadingSpinner from "../../../components/LoadingSpinner";
import Select from "../../../components/Select";
import { formatClockRange, formatDay, formatRate } from "../../../utils/format";
import { JOB_STATUS, getStatus } from "../../../utils/status";

interface PositionType {
  id: number;
  name: string;
}

interface Job {
  id: number;
  status: string;
  position_type: { id: number; name: string };
  salary_min: number;
  salary_max: number;
  start_time: string;
  end_time: string;
  worker: { id: number; first_name?: string; last_name?: string } | null;
}

// all possible job statuses
const ALL_STATUSES = ["open", "filled", "expired", "cancelled", "completed"];

export default function BusinessJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // filter state
  const [positionTypes, setPositionTypes] = useState<PositionType[]>([]);
  const [positionFilter, setPositionFilter] = useState("");
  const [statusFilters, setStatusFilters] = useState<string[]>(["open", "filled"]);
  const [sortOrder, setSortOrder] = useState("asc");

  const limit = 20;
  const debouncedPosition = useDebounce(positionFilter, 200);

  // load position types for filter dropdown
  useEffect(() => {
    api
      .get("/position-types")
      .then((res) => setPositionTypes(res.data.results ?? res.data))
      .catch((err) =>
        setError(
          axios.isAxiosError(err)
            ? err.response?.data?.error || "Failed to load shifts."
            : "Failed to load shifts."
        )
      );
  }, []);

  // fetch business's jobs
  useEffect(() => {
    async function fetchJobs() {
      setLoading(true);
      setError("");
      try {
        const params: Record<string, unknown> = {
          page,
          limit,
          sort: "start_time",
          order: sortOrder,
        };
        // send status as array so backend receives separate values (comma-joined causes 500)
        if (statusFilters.length > 0) params.status = statusFilters;
        if (debouncedPosition) params.position_type_id = debouncedPosition;

        const res = await api.get("/businesses/me/jobs", { params });
        setJobs(res.data.results);
        setCount(res.data.count);
      } catch (err) {
        setError(
          axios.isAxiosError(err)
            ? err.response?.data?.error || "Failed to load shifts."
            : "Failed to load shifts."
        );
      } finally {
        setLoading(false);
      }
    }
    fetchJobs();
  }, [page, debouncedPosition, statusFilters, sortOrder]);

  // reset to page 1 when filters change
  const prevFiltersRef = useRef({ debouncedPosition, statusFilters, sortOrder });
  useEffect(() => {
    const prev = prevFiltersRef.current;
    if (
      prev.debouncedPosition !== debouncedPosition ||
      prev.statusFilters !== statusFilters ||
      prev.sortOrder !== sortOrder
    ) {
      prevFiltersRef.current = { debouncedPosition, statusFilters, sortOrder };
      setPage(1);
    }
  }, [debouncedPosition, statusFilters, sortOrder]);

  // toggle a single status in the multi-select filter
  function toggleStatus(s: string) {
    setStatusFilters((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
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
  } else if (jobs.length === 0) {
    body = (
      <div className="empty-state">
        <p className="empty-state-title">No shifts match these filters</p>
        <p>Pick other statuses above, or post a new one.</p>
        <Link to="/business/jobs/new" className="btn-primary">
          Post a shift
        </Link>
      </div>
    );
  } else {
    body = (
      <>
        <div className="table-wrap">
          <table className="table table-stack">
            <thead>
              <tr>
                <th scope="col">Role</th>
                <th scope="col">When</th>
                <th scope="col">Rate</th>
                <th scope="col">Filled by</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => {
                const status = getStatus(JOB_STATUS, job.status);
                return (
                  <tr key={job.id}>
                    <td className="cell-primary">
                      <Link to={`/business/jobs/${job.id}`} className="row-title-link">
                        {job.position_type.name}
                      </Link>
                    </td>
                    <td data-label="When">
                      {formatDay(job.start_time)}, {formatClockRange(job.start_time, job.end_time)}
                    </td>
                    <td data-label="Rate" className="tabular">
                      {formatRate(job.salary_min, job.salary_max)}/hr
                    </td>
                    <td data-label="Filled by">
                      {job.worker && `${job.worker.first_name} ${job.worker.last_name}`}
                    </td>
                    <td data-label="Status">
                      <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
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
    <div className="BusinessJobs">
      <PageHeader
        title="Your shifts"
        meta={loading ? "" : count}
        actions={
          <Link to="/business/jobs/new" className="btn-primary">
            Post a shift
          </Link>
        }
      />

      <div className="filter-bar" role="group" aria-label="Filter and sort shifts">
        {ALL_STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            className="chip"
            aria-pressed={statusFilters.includes(s)}
            onClick={() => toggleStatus(s)}
          >
            {getStatus(JOB_STATUS, s).label}
          </button>
        ))}
        <span className="filter-gap" />
        <Select
          variant="filter"
          label="Role"
          value={positionFilter}
          onChange={setPositionFilter}
          active={positionFilter !== ""}
          options={[
            { value: "", label: "All roles" },
            ...positionTypes.map((pt) => ({ value: String(pt.id), label: pt.name })),
          ]}
        />
        <Select
          variant="filter"
          label="Sort order"
          value={sortOrder}
          onChange={setSortOrder}
          options={[
            { value: "asc", label: "Soonest first" },
            { value: "desc", label: "Latest first" },
          ]}
        />
      </div>

      <div aria-busy={loading}>{body}</div>
    </div>
  );
}
