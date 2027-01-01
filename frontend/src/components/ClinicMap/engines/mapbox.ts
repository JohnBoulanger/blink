import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import type { MapEngine } from "../engine";

const STYLE_URL = "mapbox://styles/mapbox/standard";

// mapbox standard config: a flat daytime map where the pins stay the loudest thing
const BASEMAP_CONFIG = {
  lightPreset: "day",
  showPointOfInterestLabels: false,
  showTransitLabels: false,
  showRoadLabels: true,
  showPlaceLabels: true,
  showLandmarkIcons: false,
  show3dObjects: false,
  show3dBuildings: false,
  show3dTrees: false,
  show3dLandmarks: false,
  show3dFacades: false,
  showAdminBoundaries: false,
  // the same palette as basemap.ts, so the map looks alike with and without a token
  colorLand: "#f7f5ec",
  colorBuildings: "#ece9df",
  colorCommercial: "#fbeed5",
  colorEducation: "#f3ead8",
  colorMedical: "#fbe3e1",
  colorIndustrial: "#efeee8",
  colorGreenspace: "#c9e8b1",
  colorWater: "#8fdaf5",
  colorRoads: "#e1e2e5",
  colorTrunks: "#cdd0d5",
  colorMotorways: "#b4b8c0",
  colorRoadLabels: "#5d6068",
};

export function createEngine(accessToken: string): MapEngine {
  return {
    kind: "mapbox",
    createMap: (options) =>
      // same calls as maplibre for everything the map uses
      new mapboxgl.Map({
        ...options,
        accessToken,
        style: STYLE_URL,
        config: { basemap: BASEMAP_CONFIG },
        projection: "mercator",
        pitch: 0,
        maxPitch: 0,
        logoPosition: "bottom-left",
      }) as unknown as ReturnType<MapEngine["createMap"]>,
    Marker: mapboxgl.Marker as unknown as MapEngine["Marker"],
    Popup: mapboxgl.Popup as unknown as MapEngine["Popup"],
    LngLatBounds: mapboxgl.LngLatBounds as unknown as MapEngine["LngLatBounds"],
    NavigationControl: mapboxgl.NavigationControl as unknown as MapEngine["NavigationControl"],
    AttributionControl: mapboxgl.AttributionControl as unknown as MapEngine["AttributionControl"],
  };
}
