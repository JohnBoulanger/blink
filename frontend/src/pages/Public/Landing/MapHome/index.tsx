import { useEffect, useMemo, useState } from "react";
import api from "../../../../utils/api";
import type { ClinicSummary } from "../../../../utils/clinics";
import { buildShiftPins } from "../../../../utils/shiftPins";
import useMediaQuery from "../../../../hooks/useMediaQuery";
import ClinicMap from "../../../../components/ClinicMap";
import Select from "../../../../components/Select";
import ShiftBoard, { ShiftBoardSkeleton } from "../../../../components/ShiftBoard";
import useDemoLogin, { DEMO_ACCOUNTS } from "../useDemoLogin";
import type { PublicShift } from "../types";
import "./style.css";

interface MapHomeProps {
  // clinic locations, joined on the client to place each shift
  clinics: Map<number, ClinicSummary>;
}

// space the panel takes on the left of the map, so the pins are framed beside it
const BESIDE_PANEL = { top: 64, right: 110, bottom: 190, left: 560 };

function roleOptions(shifts: PublicShift[]) {
  const names = new Map(shifts.map((s) => [String(s.position_type.id), s.position_type.name]));
  return [
    { value: "", label: "All roles" },
    ...Array.from(names, ([value, label]) => ({ value, label })).sort((a, b) =>
      a.label.localeCompare(b.label)
    ),
  ];
}

// the first screen: this week's open shifts on a map of the city
export default function MapHome({ clinics }: MapHomeProps) {
  const { enter, pending, error: loginError } = useDemoLogin();
  const [shifts, setShifts] = useState<PublicShift[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [roleId, setRoleId] = useState("");
  const [openingId, setOpeningId] = useState<number | null>(null);
  // the shift highlighted by a hovered row or map marker
  const [activeId, setActiveId] = useState<number | null>(null);
  const narrow = useMediaQuery("(max-width: 900px)");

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
    () => shifts.filter((shift) => !roleId || String(shift.position_type.id) === roleId),
    [shifts, roleId]
  );

  const pins = useMemo(
    () => buildShiftPins(visible, clinics, openShift),
    // openShift only reads stable setters and the demo login
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [visible, clinics]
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
            : "Open the sample clinic below and post one to see it here."}
        </p>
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
    <section className="MapHome" aria-labelledby="landing-title">
      <ClinicMap
        pins={pins}
        variant="price"
        activeId={activeId}
        onActiveChange={setActiveId}
        clusterNoun={["shift", "shifts"]}
        label="Map of open shifts"
        touchPan={!narrow}
        fitPadding={narrow ? undefined : BESIDE_PANEL}
        className="map-home-map"
      />

      <div className="map-home-panel">
        <header className="map-home-intro">
          <h1 id="landing-title">Clinics and eye care pros, matched in the blink of an eye.</h1>
          <p>
            A clinic is short a person, so it posts the shift. Someone qualified puts a hand up, and
            the two have 15 minutes to agree.
          </p>
        </header>

        <div className="map-home-shifts" aria-busy={loading}>
          <div className="map-home-bar">
            <h2>{loading || failed ? "Open shifts" : `${visible.length} open shifts`}</h2>
            <Select
              variant="filter"
              label="Role"
              value={roleId}
              onChange={setRoleId}
              active={roleId !== ""}
              disabled={loading}
              options={roleOptions(shifts)}
            />
          </div>
          {board}
        </div>

        <div className="map-home-demo" id="demo" role="group" aria-label="Sample accounts">
          {loginError ? (
            <p className="field-error" role="alert">
              {loginError}
            </p>
          ) : (
            <p>Look around as</p>
          )}
          <div className="map-home-accounts">
            {DEMO_ACCOUNTS.map((account) => (
              <button
                key={account.role}
                type="button"
                className={account.role === "regular" ? "btn-primary" : "btn-secondary"}
                onClick={() => enter(account.role)}
                disabled={pending !== null}
                aria-busy={pending === account.role}
              >
                {account.short}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
