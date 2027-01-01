import type { BoardShift } from "../../../components/ShiftBoard";

// shape returned by the public GET /jobs/public endpoint
export interface PublicShift extends BoardShift {
  position_type: { id: number; name: string };
}
