import type {
  ExpressionSpecification,
  FilterSpecification,
  LayerSpecification,
  StyleSpecification,
} from "maplibre-gl";
import { TORONTO_NAMES } from "./torontoNames";

// our own map style over OpenFreeMap's OpenMapTiles data: cream land, bright water,
// green parks and grey roads, so the map has colour and the pins still stand out

const LAND = "#f7f5ec";
const WATER = "#8fdaf5";
const PARK = "#c9e8b1";
const WOOD = "#bde2a3";
const SHOPS = "#fbeed5";
const SCHOOL = "#f3ead8";
const HOSPITAL = "#fbe3e1";
const AIRPORT = "#dde4f0";
const BUILDING = "#ece9df";

const REGULAR = ["Noto Sans Regular"];
const BOLD = ["Noto Sans Bold"];
const ITALIC = ["Noto Sans Italic"];

const NAME: ExpressionSpecification = ["coalesce", ["get", "name_en"], ["get", "name"]];

// line width that grows with zoom, given as [zoom, px] stops
function width(...stops: number[]): ExpressionSpecification {
  return ["interpolate", ["exponential", 1.4], ["zoom"], ...stops] as ExpressionSpecification;
}

function area(
  id: string,
  layer: string,
  classes: string[],
  color: string,
  opacity = 1
): LayerSpecification {
  return {
    id,
    type: "fill",
    source: "map",
    "source-layer": layer,
    filter: ["match", ["get", "class"], classes, true, false] as FilterSpecification,
    paint: { "fill-color": color, "fill-opacity": opacity },
  };
}

interface Road {
  id: string;
  classes: string[];
  color: string;
  edge: string;
  minzoom: number;
  stops: number[];
}

// drawn in this order, so the larger roads sit on top
const ROADS: Road[] = [
  {
    id: "minor",
    classes: ["minor", "service"],
    color: "#ffffff",
    edge: "#e4e3dc",
    minzoom: 12.5,
    stops: [12.5, 0.5, 14, 1.8, 16, 6, 18, 16],
  },
  {
    id: "secondary",
    classes: ["secondary", "tertiary"],
    color: "#ffffff",
    edge: "#cfd1d5",
    minzoom: 10,
    stops: [10, 0.5, 12, 1.6, 14, 4, 16, 9, 18, 22],
  },
  {
    id: "primary",
    classes: ["primary", "trunk"],
    color: "#dfe1e5",
    edge: "#bfc2c8",
    minzoom: 8,
    stops: [8, 0.6, 12, 2.2, 14, 5, 16, 11, 18, 26],
  },
  {
    id: "motorway",
    classes: ["motorway"],
    color: "#b4b8c0",
    edge: "#9a9ea8",
    minzoom: 6,
    stops: [6, 0.8, 11, 2.4, 13, 4.5, 16, 12, 18, 26],
  },
];

function roadLayer(road: Road, part: "edge" | "fill"): LayerSpecification {
  const stops = width(...road.stops);
  return {
    id: `road-${road.id}-${part}`,
    type: "line",
    source: "map",
    "source-layer": "transportation",
    minzoom: road.minzoom,
    filter: [
      "all",
      ["match", ["get", "class"], road.classes, true, false],
      ["match", ["geometry-type"], ["LineString", "MultiLineString"], true, false],
    ] as FilterSpecification,
    layout: { "line-cap": part === "edge" ? "butt" : "round", "line-join": "round" },
    paint:
      part === "edge"
        ? { "line-color": road.edge, "line-width": 1, "line-gap-width": stops }
        : { "line-color": road.color, "line-width": stops },
  };
}

function nameLayer(
  id: string,
  kind: string,
  font: string[],
  color: string,
  halo: string,
  size: number
): LayerSpecification {
  return {
    id,
    type: "symbol",
    source: "names",
    minzoom: 11,
    filter: ["==", ["get", "kind"], kind],
    layout: {
      "text-field": ["get", "name"],
      "text-font": font,
      "text-size": size,
      "text-max-width": 7,
      "text-padding": 4,
      ...(kind === "area" && { "text-transform": "uppercase", "text-letter-spacing": 0.04 }),
    },
    paint: { "text-color": color, "text-halo-color": halo, "text-halo-width": 1.5 },
  };
}

export const BASEMAP: StyleSpecification = {
  version: 8,
  glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
  sources: {
    map: { type: "vector", url: "https://tiles.openfreemap.org/planet" },
    names: { type: "geojson", data: TORONTO_NAMES },
  },
  layers: [
    { id: "land", type: "background", paint: { "background-color": LAND } },
    area("shops", "landuse", ["commercial", "retail"], SHOPS),
    area("school", "landuse", ["school", "university", "college", "kindergarten"], SCHOOL),
    area("hospital", "landuse", ["hospital"], HOSPITAL),
    area("grass", "landcover", ["grass"], PARK),
    area("wood", "landcover", ["wood"], WOOD),
    area("cemetery", "landuse", ["cemetery", "pitch", "track"], PARK, 0.8),
    area("sand", "landcover", ["sand"], "#f6ecc4"),
    {
      id: "airport",
      type: "fill",
      source: "map",
      "source-layer": "aeroway",
      filter: ["match", ["geometry-type"], ["Polygon", "MultiPolygon"], true, false],
      paint: { "fill-color": AIRPORT },
    },
    {
      id: "river",
      type: "line",
      source: "map",
      "source-layer": "waterway",
      paint: { "line-color": WATER, "line-width": width(10, 0.8, 14, 3, 18, 12) },
    },
    {
      id: "water",
      type: "fill",
      source: "map",
      "source-layer": "water",
      paint: { "fill-color": WATER },
    },
    {
      id: "building",
      type: "fill",
      source: "map",
      "source-layer": "building",
      minzoom: 14,
      paint: {
        "fill-color": BUILDING,
        "fill-outline-color": "#dedacd",
        "fill-opacity": ["interpolate", ["linear"], ["zoom"], 14, 0, 15, 1],
      },
    },
    ...ROADS.map((road) => roadLayer(road, "edge")),
    ...ROADS.map((road) => roadLayer(road, "fill")),
    {
      id: "rail",
      type: "line",
      source: "map",
      "source-layer": "transportation",
      minzoom: 12,
      filter: [
        "all",
        ["==", ["get", "class"], "rail"],
        ["!=", ["get", "brunnel"], "tunnel"],
      ] as FilterSpecification,
      paint: { "line-color": "#c3c3c7", "line-width": width(12, 0.6, 16, 2) },
    },
    {
      id: "street-name",
      type: "symbol",
      source: "map",
      "source-layer": "transportation_name",
      minzoom: 12.2,
      filter: [
        "match",
        ["get", "class"],
        ["primary", "secondary", "tertiary", "trunk"],
        true,
        false,
      ],
      layout: {
        "symbol-placement": "line",
        "symbol-spacing": 420,
        "text-field": NAME,
        "text-font": REGULAR,
        "text-size": ["interpolate", ["linear"], ["zoom"], 12, 10, 16, 13],
      },
      paint: { "text-color": "#5d6068", "text-halo-color": "#ffffff", "text-halo-width": 1.4 },
    },
    {
      id: "minor-street-name",
      type: "symbol",
      source: "map",
      "source-layer": "transportation_name",
      minzoom: 15,
      filter: ["==", ["get", "class"], "minor"],
      layout: {
        "symbol-placement": "line",
        "text-field": NAME,
        "text-font": REGULAR,
        "text-size": 11,
      },
      paint: { "text-color": "#7a7d84", "text-halo-color": "#ffffff", "text-halo-width": 1.4 },
    },
    nameLayer("water-name", "water", ITALIC, "#3f86b8", "#a9e3f8", 13),
    nameLayer("park-name", "park", BOLD, "#3f8f3a", "#f4fbef", 11),
    nameLayer("area-name", "area", BOLD, "#63666e", LAND, 10.5),
    {
      id: "city-name",
      type: "symbol",
      source: "map",
      "source-layer": "place",
      maxzoom: 11.5,
      filter: ["match", ["get", "class"], ["city", "town"], true, false],
      layout: { "text-field": NAME, "text-font": BOLD, "text-size": 16 },
      paint: { "text-color": "#2b2d31", "text-halo-color": "#ffffff", "text-halo-width": 1.6 },
    },
  ],
};
