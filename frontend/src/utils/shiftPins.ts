import type { MapPin } from "../components/ClinicMap";
import type { BoardShift } from "../components/ShiftBoard";
import { hasLocation, type ClinicSummary } from "./clinics";
import { formatDay, formatRate, formatShiftWhen } from "./format";

// one rate marker per shift at its clinic; clinics without a location are left out
export function buildShiftPins(
  shifts: BoardShift[],
  clinics: Map<number, ClinicSummary>,
  onOpen?: (e: React.MouseEvent<HTMLAnchorElement>, shiftId: number) => void
): MapPin[] {
  return shifts.flatMap((shift) => {
    const clinic = clinics.get(shift.business.id);
    if (!hasLocation(clinic)) return [];
    const { business_name: businessName } = shift.business;
    const rate = formatRate(shift.salary_min, shift.salary_max);
    return [
      {
        id: shift.id,
        lat: clinic.location.lat,
        lon: clinic.location.lon,
        label: rate,
        title: `${businessName}, ${shift.position_type.name}, ${formatDay(shift.start_time)}, ${rate} per hour`,
        card: {
          businessId: shift.business.id,
          businessName,
          lines: [shift.position_type.name, formatShiftWhen(shift.start_time, shift.end_time)],
          rate,
          to: `/jobs/${shift.id}`,
          linkLabel: "View shift",
          onOpen: onOpen && ((e: React.MouseEvent<HTMLAnchorElement>) => onOpen(e, shift.id)),
        },
      },
    ];
  });
}
