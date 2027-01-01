import type { GeoJSONSourceSpecification } from "maplibre-gl";

// neighbourhoods and parks, from OpenStreetMap. the tiles only carry these names
// from zoom 14, and the map usually opens further out
type Name = [name: string, lon: number, lat: number, kind: "area" | "park" | "water"];

const NAMES: Name[] = [
  ["Parkdale", -79.433, 43.6392, "area"],
  ["Liberty Village", -79.418, 43.6389, "area"],
  ["The Beaches", -79.2967, 43.671, "area"],
  ["Leslieville", -79.3328, 43.6627, "area"],
  ["Corktown", -79.3585, 43.6556, "area"],
  ["Riverdale", -79.3509, 43.6706, "area"],
  ["Roncesvalles", -79.4495, 43.6475, "area"],
  ["Chinatown", -79.398, 43.6529, "area"],
  ["East York", -79.3279, 43.6914, "area"],
  ["Greektown", -79.3489, 43.6779, "area"],
  ["Forest Hill", -79.4139, 43.6936, "area"],
  ["The Annex", -79.4053, 43.6703, "area"],
  ["Yorkville", -79.3902, 43.6714, "area"],
  ["Deer Park", -79.3941, 43.6881, "area"],
  ["Cabbagetown", -79.367, 43.6645, "area"],
  ["Little Italy", -79.4149, 43.6552, "area"],
  ["Harbourfront", -79.3801, 43.6401, "area"],
  ["High Park", -79.4638, 43.6463, "park"],
  ["Toronto Islands", -79.3773, 43.6195, "park"],
  ["Queen's Park", -79.3924, 43.6645, "park"],
  ["Trinity Bellwoods Park", -79.4139, 43.6476, "park"],
  ["Christie Pits", -79.4208, 43.6647, "park"],
  ["Moore Park Ravine", -79.3728, 43.6917, "park"],
  ["Lake Ontario", -79.425, 43.622, "water"],
  ["Inner Harbour", -79.377, 43.633, "water"],
];

export const TORONTO_NAMES: GeoJSONSourceSpecification["data"] = {
  type: "FeatureCollection",
  features: NAMES.map(([name, lon, lat, kind]) => ({
    type: "Feature",
    properties: { name, kind },
    geometry: { type: "Point", coordinates: [lon, lat] },
  })),
};
