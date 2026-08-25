import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { getDistrict, type DistrictInfo } from "../data/districts";
import { populationDensity } from "../lib/format";

const GEOJSON_URL = `${import.meta.env.BASE_URL}saxony-districts.geojson`;

// Saxony spans roughly 50.1–51.7 N and 11.8–15.1 E.
const SAXONY_CENTER: L.LatLngExpression = [51.05, 13.35];

const URBAN_COLOR = "#d94801";
const RURAL_COLOR = "#2171b5";
const SELECTED_COLOR = "#111827";

interface FeatureProps {
  rs: string;
  name: string;
  bez: string;
}

export interface SaxonyMapHandle {
  selectByRs(rs: string): void;
  reset(): void;
}

function baseStyle(kind: DistrictInfo["kind"] | undefined): L.PathOptions {
  const color = kind === "urban" ? URBAN_COLOR : RURAL_COLOR;
  return {
    color: "#ffffff",
    weight: 1.5,
    fillColor: color,
    fillOpacity: 0.55,
  };
}

function hoverStyle(): L.PathOptions {
  return { weight: 3, fillOpacity: 0.75, color: "#ffffff" };
}

function selectedStyle(): L.PathOptions {
  return { color: SELECTED_COLOR, weight: 3.5, fillOpacity: 0.85 };
}

export async function createSaxonyMap(
  container: HTMLElement,
  onSelect: (district: DistrictInfo | null) => void,
): Promise<SaxonyMapHandle> {
  const map = L.map(container, {
    center: SAXONY_CENTER,
    zoom: 8,
    scrollWheelZoom: true,
  });

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(map);

  const response = await fetch(GEOJSON_URL);
  if (!response.ok) {
    throw new Error(`Failed to load districts GeoJSON: ${response.status}`);
  }
  const geojson = (await response.json()) as GeoJSON.FeatureCollection;

  const layersByRs = new Map<string, L.Path>();
  let selectedRs: string | null = null;

  const restyle = (rs: string) => {
    const layer = layersByRs.get(rs);
    if (!layer) return;
    const props = (layer as L.Path & { feature?: GeoJSON.Feature }).feature
      ?.properties as FeatureProps | undefined;
    const info = props ? getDistrict(props.rs) : undefined;
    layer.setStyle(baseStyle(info?.kind));
    if (rs === selectedRs) layer.setStyle(selectedStyle());
  };

  const select = (rs: string | null) => {
    const previous = selectedRs;
    selectedRs = rs;
    if (previous && previous !== rs) restyle(previous);
    if (rs) {
      restyle(rs);
      const layer = layersByRs.get(rs);
      if (layer && "getBounds" in layer) {
        map.fitBounds((layer as L.Polygon).getBounds(), { padding: [24, 24] });
      }
      onSelect(getDistrict(rs) ?? null);
    } else {
      onSelect(null);
    }
  };

  const geoLayer = L.geoJSON(geojson, {
    style: (feature) => {
      const props = feature?.properties as FeatureProps | undefined;
      const info = props ? getDistrict(props.rs) : undefined;
      return baseStyle(info?.kind);
    },
    onEachFeature: (feature, layer) => {
      const props = feature.properties as FeatureProps;
      const info = getDistrict(props.rs);
      layersByRs.set(props.rs, layer as L.Path);

      const path = layer as L.Path;
      if (info) {
        path.bindTooltip(
          `<strong>${info.name}</strong><br>${populationDensity(info)} Einw./km²`,
          { sticky: true },
        );
      }

      path.on("mouseover", () => {
        if (props.rs !== selectedRs) path.setStyle(hoverStyle());
      });
      path.on("mouseout", () => {
        if (props.rs !== selectedRs) restyle(props.rs);
      });
      path.on("click", () => select(props.rs));
    },
  }).addTo(map);

  map.fitBounds(geoLayer.getBounds(), { padding: [16, 16] });

  return {
    selectByRs: (rs: string) => select(rs),
    reset: () => {
      select(null);
      map.fitBounds(geoLayer.getBounds(), { padding: [16, 16] });
    },
  };
}
