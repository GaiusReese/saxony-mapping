import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { DISTRICTS, getDistrict } from "../src/data/districts";

interface Feature {
  properties: { rs: string; name: string; bez: string };
  geometry: { type: string; coordinates: unknown };
}

const geojson = JSON.parse(
  readFileSync(
    fileURLToPath(new URL("../public/saxony-districts.geojson", import.meta.url)),
    "utf-8",
  ),
) as { type: string; features: Feature[] };

describe("Saxony district metadata", () => {
  it("lists the 13 current districts", () => {
    expect(DISTRICTS).toHaveLength(13);
  });

  it("has exactly 3 urban and 10 rural districts", () => {
    expect(DISTRICTS.filter((d) => d.kind === "urban")).toHaveLength(3);
    expect(DISTRICTS.filter((d) => d.kind === "rural")).toHaveLength(10);
  });

  it("uses unique Saxon RS codes (prefix 14)", () => {
    const codes = new Set(DISTRICTS.map((d) => d.rs));
    expect(codes.size).toBe(DISTRICTS.length);
    for (const d of DISTRICTS) {
      expect(d.rs).toMatch(/^14\d{3}$/);
    }
  });

  it("looks districts up by RS code", () => {
    expect(getDistrict("14612")?.name).toBe("Dresden");
    expect(getDistrict("00000")).toBeUndefined();
  });
});

describe("GeoJSON boundaries", () => {
  it("is a FeatureCollection with 13 polygon features", () => {
    expect(geojson.type).toBe("FeatureCollection");
    expect(geojson.features).toHaveLength(13);
    for (const f of geojson.features) {
      expect(["Polygon", "MultiPolygon"]).toContain(f.geometry.type);
    }
  });

  it("matches every GeoJSON feature to district metadata by RS", () => {
    const geoCodes = geojson.features.map((f) => f.properties.rs).sort();
    const metaCodes = DISTRICTS.map((d) => d.rs).sort();
    expect(geoCodes).toEqual(metaCodes);
  });
});
