import { describe, expect, it } from "vitest";
import {
  formatArea,
  formatNumber,
  formatPopulation,
  populationDensity,
  saxonyTotals,
} from "../src/lib/format";
import { DISTRICTS, getDistrict } from "../src/data/districts";

describe("formatting helpers", () => {
  it("formats numbers with German grouping", () => {
    expect(formatNumber(563311)).toBe("563.311");
  });

  it("formats population and area with units", () => {
    expect(formatPopulation(1000)).toBe("1.000 Einw.");
    expect(formatArea(328)).toBe("328 km²");
  });

  it("computes population density", () => {
    const dresden = getDistrict("14612")!;
    expect(populationDensity(dresden)).toBe(Math.round(563311 / 328));
  });
});

describe("saxonyTotals", () => {
  it("aggregates all districts", () => {
    const totals = saxonyTotals();
    expect(totals.districts).toBe(13);
    expect(totals.urban).toBe(3);
    expect(totals.rural).toBe(10);
    expect(totals.population).toBe(
      DISTRICTS.reduce((sum, d) => sum + d.population, 0),
    );
    expect(totals.areaKm2).toBe(DISTRICTS.reduce((sum, d) => sum + d.areaKm2, 0));
  });
});
