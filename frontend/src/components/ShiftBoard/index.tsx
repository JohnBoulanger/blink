import { Link } from "react-router-dom";
import { formatClockRange, formatDay, formatRate } from "../../utils/format";
import "./style.css";

export interface BoardShift {
  id: number;
  position_type: { name: string };
  business: { id: number; business_name: string };
  start_time: string;
  end_time: string;
  salary_min: number;
  salary_max: number;
}

interface ShiftBoardProps {
  // already in date order
  shifts: BoardShift[];
  // heading level for the days, one below the heading above the board
  headingLevel?: 2 | 3;
  // off where every shift belongs to the clinic the page is about
  showClinic?: boolean;
  onOpen?: (e: React.MouseEvent<HTMLAnchorElement>, id: number) => void;
  // the shift whose page is being opened
  openingId?: number | null;
  // highlighted from outside, e.g. by its map marker
  activeId?: number | null;
  onActiveChange?: (id: number | null) => void;
}

// the hours the bar covers, 8am to 8pm
const DAY_START = 8;
const DAY_END = 20;

function groupByDay(shifts: BoardShift[]): { day: string; shifts: BoardShift[] }[] {
  const days = new Map<string, BoardShift[]>();
  for (const shift of shifts) {
    const day = formatDay(shift.start_time);
    days.set(day, [...(days.get(day) ?? []), shift]);
  }
  return Array.from(days, ([day, list]) => ({ day, shifts: list }));
}

// where a shift sits in the day, as percentages of the bar
function barPosition(shift: BoardShift): React.CSSProperties {
  const start = new Date(shift.start_time);
  const startHour = start.getHours() + start.getMinutes() / 60;
  const length = (new Date(shift.end_time).getTime() - start.getTime()) / 3600000;
  const toPercent = (hour: number) =>
    (Math.min(DAY_END, Math.max(DAY_START, hour)) - DAY_START) * (100 / (DAY_END - DAY_START));
  const left = toPercent(startHour);
  return { left: `${left}%`, width: `${Math.max(4, toPercent(startHour + length) - left)}%` };
}

// open shifts set out by day, like a clinic's appointment sheet
export default function ShiftBoard({
  shifts,
  headingLevel = 2,
  showClinic = true,
  onOpen,
  openingId = null,
  activeId = null,
  onActiveChange,
}: ShiftBoardProps) {
  const Heading = `h${headingLevel}` as const;

  return (
    <div className="ShiftBoard">
      {groupByDay(shifts).map((group) => (
        <section key={group.day} className="board-day">
          <Heading className="board-day-head">
            {group.day}
            <span className="board-scale" aria-hidden="true">
              <span>8am</span>
              <span>8pm</span>
            </span>
            <span className="board-day-count">
              {group.shifts.length} shift{group.shifts.length === 1 ? "" : "s"}
            </span>
          </Heading>
          <ul className="board-rows">
            {group.shifts.map((shift) => (
              <li key={shift.id}>
                <Link
                  to={`/jobs/${shift.id}`}
                  className={`board-row${activeId === shift.id ? " active" : ""}`}
                  onClick={onOpen && ((e) => onOpen(e, shift.id))}
                  aria-busy={openingId === shift.id}
                  onMouseEnter={() => onActiveChange?.(shift.id)}
                  onMouseLeave={() => onActiveChange?.(null)}
                  onFocus={() => onActiveChange?.(shift.id)}
                  onBlur={() => onActiveChange?.(null)}
                >
                  <span className="board-time">
                    {formatClockRange(shift.start_time, shift.end_time)}
                  </span>
                  <span className="board-track" aria-hidden="true">
                    <span className="board-bar" style={barPosition(shift)} />
                  </span>
                  <span className="board-what">
                    <span className="board-role">{shift.position_type.name}</span>
                    {showClinic && (
                      <span className="board-clinic">{shift.business.business_name}</span>
                    )}
                  </span>
                  <span className="board-rate tabular">
                    {openingId === shift.id ? (
                      <span className="btn-spinner" role="status" aria-label="Opening" />
                    ) : (
                      <>
                        {formatRate(shift.salary_min, shift.salary_max)}
                        <span className="board-rate-unit">/hr</span>
                      </>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

// placeholder rows while the shifts load
export function ShiftBoardSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="ShiftBoard" aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="board-row board-row-skeleton">
          <span />
          <span className="board-track" />
          <span />
          <span />
        </div>
      ))}
    </div>
  );
}
