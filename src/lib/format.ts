import { DISTRICTS, type DistrictInfo } from "../data/districts";

const numberFormat = new Intl.NumberFormat("de-DE");

export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

export function formatPopulation(value: number): string {
  return `${formatNumber(value)} Einw.`;
}

export function formatArea(areaKm2: number): string {
  return `${formatNumber(areaKm2)} km²`;
}

/** Residents per square kilometre, rounded to the nearest integer. */
export function populationDensity(district: DistrictInfo): number {
  return Math.round(district.population / district.areaKm2);
}

export interface SaxonyTotals {
  districts: number;
  urban: number;
  rural: number;
  population: number;
  areaKm2: number;
}

export function saxonyTotals(districts: readonly DistrictInfo[] = DISTRICTS): SaxonyTotals {
  return districts.reduce<SaxonyTotals>(
    (acc, d) => {
      acc.districts += 1;
      acc.population += d.population;
      acc.areaKm2 += d.areaKm2;
      if (d.kind === "urban") acc.urban += 1;
      else acc.rural += 1;
      return acc;
    },
    { districts: 0, urban: 0, rural: 0, population: 0, areaKm2: 0 },
  );
}
