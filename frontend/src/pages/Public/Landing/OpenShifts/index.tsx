import { useEffect, useMemo, useRef, useState } from "react";
import api from "../../../../utils/api";
import type { ClinicSummary } from "../../../../utils/clinics";
import { buildShiftPins } from "../../../../utils/shiftPins";
import useMediaQuery from "../../../../hooks/useMediaQuery";
import ClinicMap from "../../../../components/ClinicMap";
import Select from "../../../../components/Select";
import ShiftBoard, { ShiftBoardSkeleton } from "../../../../components/ShiftBoard";
import useDemoLogin from "../useDemoLogin";
import type { PublicShift } from "../types";
import "./style.css";

interface OpenShiftsProps {
  // clinic locations, joined on the client to place each shift
  clinics: Map<number, ClinicSummary>;
}

// the distinct values of one field, as select options in name order
function toOptions(items: { id: number; name: string }[], allLabel: string) {
  const names = new Map(items.map((item) => [String(item.id), item.name]));
  return [
    { value: "", label: allLabel },
    ...Array.from(names, ([value, label]) => ({ value, label })).sort((a, b) =>
      a.label.localeCompare(b.label)
    ),
  ];
}

export default function OpenShifts({ clinics }: OpenShiftsProps) {
  const { enter, pending, error: loginError } = useDemoLogin();
  const [shifts, setShifts] = useState<PublicShift[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [roleId, setRoleId] = useState("");
  const [clinicId, setClinicId] = useState("");
  const [openingId, setOpeningId] = useState<number | null>(null);
  // the shift highlighted by a hovered row or map marker
  const [activeId, setActiveId] = useState<number | null>(null);
  const narrow = useMediaQuery("(max-width: 900px)");
  const [sheetWanted, setSheetOpen] = useState(false);
  const sheetOpen = sheetWanted && narrow;
  const showMapRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/jobs/public")
      .then((res) => {
        if (!cancelled) setShifts(res.data.results as PublicShift[]);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function openShift(e: React.MouseEvent, id: number) {
    e.preventDefault();
    setOpeningId(id);
    enter("regular", `/jobs/${id}`);
  }

  const visible = useMemo(
    () =>
      shifts.filter(
        (shift) =>
          (!roleId || String(shift.position_type.id) === roleId) &&
          (!clinicId || String(shift.business.id) === clinicId)
      ),
    [shifts, roleId, clinicId]
  );

  const pins = useMemo(
    () => buildShiftPins(visible, clinics, openShift),
    // openShift only reads stable setters and the demo login
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [visible, clinics]
  );

  // the full-screen map on phones: lock the page and close on escape
  useEffect(() => {
    if (!sheetOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSheet();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [sheetOpen]);

  function closeSheet() {
    setSheetOpen(false);
    requestAnimationFrame(() => showMapRef.current?.focus());
  }

  const hasMap = !loading && !failed && clinics.size > 0;
  const map = (
    <ClinicMap
      pins={pins}
      variant="price"
      activeId={activeId}
      onActiveChange={setActiveId}
      clusterNoun={["shift", "shifts"]}
      label="Map of open shifts"
      className="open-shifts-map"
    />
  );

  let board: React.ReactNode;
  if (loading) {
    board = <ShiftBoardSkeleton />;
  } else if (failed || shifts.length === 0) {
    board = (
      <div className="empty-state">
        <p className="empty-state-title">
          {failed ? "The shifts did not load" : "No open shifts right now"}
        </p>
        <p>
          {failed
            ? "Refresh the page to try again."
            : "Open the sample clinic above and post one to see it here."}
        </p>
      </div>
    );
  } else if (visible.length === 0) {
    board = (
      <div className="empty-state">
        <p className="empty-state-title">No shifts match</p>
        <p>This clinic has nothing open for that role this week.</p>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            setRoleId("");
            setClinicId("");
          }}
        >
          Clear filters
        </button>
      </div>
    );
  } else {
    board = (
      <ShiftBoard
        shifts={visible}
        headingLevel={3}
        onOpen={openShift}
        openingId={pending !== null ? openingId : null}
        activeId={activeId}
        onActiveChange={setActiveId}
      />
    );
  }

  return (
    <section className="OpenShifts" aria-labelledby="shifts-title" aria-busy={loading}>
      <div className="container">
        <div className="open-shifts-head">
          <h2 id="shifts-title">Open shifts this week</h2>
          <div className="open-shifts-filters" role="group" aria-label="Filter shifts">
            <Select
              variant="filter"
              label="Role"
              value={roleId}
              onChange={setRoleId}
              active={roleId !== ""}
              disabled={loading}
              options={toOptions(
                shifts.map((s) => s.position_type),
                "All roles"
              )}
            />
            <Select
              variant="filter"
              label="Clinic"
              value={clinicId}
              onChange={setClinicId}
              active={clinicId !== ""}
              disabled={loading}
              options={toOptions(
                shifts.map((s) => ({ id: s.business.id, name: s.business.business_name })),
                "All clinics"
              )}
            />
            {hasMap && narrow && (
              <button
                type="button"
                ref={showMapRef}
                className="btn-secondary"
                onClick={() => setSheetOpen(true)}
              >
                Map
              </button>
            )}
          </div>
        </div>
        {loginError && (
          <p className="error-message" role="alert">
            {loginError}
          </p>
        )}
        <div className="open-shifts-layout">
          <div>{board}</div>
          {hasMap && !narrow && <div className="open-shifts-map-col">{map}</div>}
        </div>
      </div>

      {hasMap && sheetOpen && (
        <div
          className="open-shifts-sheet"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sheet-title"
        >
          <div className="open-shifts-sheet-bar">
            <h2 id="sheet-title">Open shifts this week</h2>
            <button type="button" ref={closeRef} className="btn-secondary" onClick={closeSheet}>
              Close map
            </button>
          </div>
          {map}
        </div>
      )}
    </section>
  );
}
