import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import api from "../../../utils/api";
import useDebounce from "../../../hooks/useDebounce";
import useMediaQuery from "../../../hooks/useMediaQuery";
import { getClinicDirectory, type ClinicSummary } from "../../../utils/clinics";
import { buildShiftPins } from "../../../utils/shiftPins";
import Pagination from "../../../components/Pagination";
import PageHeader from "../../../components/PageHeader";
import ShiftBoard, { ShiftBoardSkeleton, type BoardShift } from "../../../components/ShiftBoard";
import ClinicMap from "../../../components/ClinicMap";
import EyeChart from "../../../components/EyeChart";
import Select from "../../../components/Select";
import "./style.css";

interface PositionType {
  id: number;
  name: string;
}

export default function Jobs() {
  // filters can arrive from the landing page search
  const [searchParams, setSearchParams] = useSearchParams();
  const businessFilter = searchParams.get("business_id") ?? "";
  const [jobs, setJobs] = useState<BoardShift[]>([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [positionTypes, setPositionTypes] = useState<PositionType[]>([]);
  const [positionFilter, setPositionFilter] = useState(searchParams.get("position_type_id") ?? "");
  const [sortOrder, setSortOrder] = useState("asc");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const limit = 20;

  // clinic locations come from the public clinic list, joined on the client
  const [clinics, setClinics] = useState<Map<number, ClinicSummary>>(new Map());
  // the shift highlighted by a hovered row or map marker
  const [activeId, setActiveId] = useState<number | null>(null);
  const isPhone = useMediaQuery("(max-width: 768px)");
  const [showMap, setShowMap] = useState(false);

  // debounce the position filter to avoid rapid re-fetches
  const debouncedPosition = useDebounce(positionFilter, 200);

  // load position types for the filter dropdown
  useEffect(() => {
    api
      .get("/position-types")
      .then((res) => setPositionTypes(res.data.results ?? res.data))
      .catch((err) =>
        setError(
          axios.isAxiosError(err)
            ? err.response?.data?.error || "Failed to load jobs"
            : "Failed to load jobs"
        )
      );
  }, []);

  // the map is optional, so a failure leaves the list as it is
  useEffect(() => {
    let cancelled = false;
    getClinicDirectory()
      .then((map) => {
        if (!cancelled) setClinics(map);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  // fetch jobs — reset to page 1 when filters change, otherwise use current page
  useEffect(() => {
    // track whether this effect fired due to a filter change vs a page change
    const targetPage = page;

    async function fetchJobs() {
      setLoading(true);
      setError("");
      try {
        const params: Record<string, string | number> = {
          page: targetPage,
          limit,
          sort: "start_time",
          order: sortOrder,
        };
        if (debouncedPosition) params.position_type_id = debouncedPosition;
        if (businessFilter) params.business_id = businessFilter;
        const res = await api.get("/jobs", { params });
        setJobs(res.data.results);
        setCount(res.data.count);
      } catch (err) {
        setError(
          axios.isAxiosError(err)
            ? err.response?.data?.error || "Failed to load jobs"
            : "Failed to load jobs"
        );
      } finally {
        setLoading(false);
      }
    }
    fetchJobs();
  }, [page, debouncedPosition, businessFilter, sortOrder]);

  // reset page to 1 when filter/sort changes (separate from fetch to avoid stale page)
  const prevFiltersRef = useRef({ debouncedPosition, businessFilter, sortOrder });
  useEffect(() => {
    const prev = prevFiltersRef.current;
    if (
      prev.debouncedPosition !== debouncedPosition ||
      prev.businessFilter !== businessFilter ||
      prev.sortOrder !== sortOrder
    ) {
      prevFiltersRef.current = { debouncedPosition, businessFilter, sortOrder };
      setPage(1);
    }
  }, [debouncedPosition, businessFilter, sortOrder]);

  function clearBusinessFilter() {
    const next = new URLSearchParams(searchParams);
    next.delete("business_id");
    setSearchParams(next);
  }

  const pins = useMemo(() => buildShiftPins(jobs, clinics), [jobs, clinics]);

  const totalPages = Math.ceil(count / limit);
  const clinicName =
    clinics.get(Number(businessFilter))?.business_name ??
    jobs[0]?.business.business_name ??
    "Selected clinic";
  const filtered = Boolean(businessFilter || positionFilter);
  const mapVisible = !isPhone || showMap;
  const listVisible = !isPhone || !showMap;

  let results: React.ReactNode;
  if (loading) {
    results = <ShiftBoardSkeleton rows={10} />;
  } else if (error) {
    results = (
      <p className="error-message" role="alert">
        {error}
      </p>
    );
  } else if (jobs.length === 0) {
    results = (
      <div className="empty-state">
        {filtered && <EyeChart />}
        <p className="empty-state-title">
          {filtered ? "No shifts match these filters" : "No open shifts right now"}
        </p>
        <p>
          {filtered
            ? "Try another role, or clear the filters to see every open shift."
            : "Clinics post through the week, so check back tomorrow."}
        </p>
        {filtered && (
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setPositionFilter("");
              if (businessFilter) clearBusinessFilter();
            }}
          >
            Clear filters
          </button>
        )}
      </div>
    );
  } else {
    results = (
      <>
        <ShiftBoard shifts={jobs} activeId={activeId} onActiveChange={setActiveId} />
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </>
    );
  }

  return (
    <div className="Jobs">
      <PageHeader
        title="Find shifts"
        meta={loading ? "" : `${count} open${businessFilter ? ` at ${clinicName}` : ""}`}
      />

      <div className="filter-bar" role="group" aria-label="Filter and sort shifts">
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

        {businessFilter && (
          <span className="jobs-clinic-chip">
            {clinicName}
            <button type="button" onClick={clearBusinessFilter} aria-label="Clear clinic filter">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </span>
        )}

        {isPhone && (
          <button type="button" className="btn-secondary" onClick={() => setShowMap((v) => !v)}>
            {showMap ? "List" : "Map"}
          </button>
        )}
      </div>

      <div className="jobs-layout">
        {listVisible && (
          <div className="jobs-results" aria-busy={loading}>
            {results}
          </div>
        )}

        {mapVisible && (
          <aside className="jobs-map" aria-label="Map of the shifts in these results">
            <ClinicMap
              pins={pins}
              variant="price"
              activeId={activeId}
              onActiveChange={setActiveId}
              clusterNoun={["shift", "shifts"]}
              label="Open shifts on a map"
              touchPan
              className="jobs-map-frame"
            />
            {!loading && jobs.length > 0 && pins.length === 0 && (
              <p className="jobs-map-note">Clinic locations did not load.</p>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
