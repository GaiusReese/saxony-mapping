export type DistrictKind = "urban" | "rural";

export interface DistrictInfo {
  /** Official Regionalschlüssel (RS) code, matches the GeoJSON feature id. */
  rs: string;
  /** District name (German). */
  name: string;
  /** Administrative seat (Kreisstadt / Verwaltungssitz). */
  seat: string;
  /** Urban district (kreisfreie Stadt) or rural district (Landkreis). */
  kind: DistrictKind;
  /** Resident population (2022, Statistisches Landesamt Sachsen). */
  population: number;
  /** Area in square kilometres. */
  areaKm2: number;
}

/**
 * The 13 districts of the Free State of Saxony (Freistaat Sachsen).
 * Three urban districts (kreisfreie Städte) and ten rural districts (Landkreise).
 * Figures: population as of 2022, area from official district records.
 */
export const DISTRICTS: readonly DistrictInfo[] = [
  { rs: "14511", name: "Chemnitz", seat: "Chemnitz", kind: "urban", population: 249237, areaKm2: 221 },
  { rs: "14521", name: "Erzgebirgskreis", seat: "Annaberg-Buchholz", kind: "rural", population: 330563, areaKm2: 1828 },
  { rs: "14522", name: "Mittelsachsen", seat: "Freiberg", kind: "rural", population: 302995, areaKm2: 2117 },
  { rs: "14523", name: "Vogtlandkreis", seat: "Plauen", kind: "rural", population: 225072, areaKm2: 1412 },
  { rs: "14524", name: "Zwickau", seat: "Zwickau", kind: "rural", population: 314044, areaKm2: 950 },
  { rs: "14612", name: "Dresden", seat: "Dresden", kind: "urban", population: 563311, areaKm2: 328 },
  { rs: "14625", name: "Bautzen", seat: "Bautzen", kind: "rural", population: 297064, areaKm2: 2395 },
  { rs: "14626", name: "Görlitz", seat: "Görlitz", kind: "rural", population: 249368, areaKm2: 2111 },
  { rs: "14627", name: "Meißen", seat: "Meißen", kind: "rural", population: 241925, areaKm2: 1454 },
  { rs: "14628", name: "Sächsische Schweiz-Osterzgebirge", seat: "Pirna", kind: "rural", population: 245611, areaKm2: 1654 },
  { rs: "14713", name: "Leipzig (Stadt)", seat: "Leipzig", kind: "urban", population: 616093, areaKm2: 297 },
  { rs: "14729", name: "Leipzig (Landkreis)", seat: "Borna", kind: "rural", population: 258750, areaKm2: 1651 },
  { rs: "14730", name: "Nordsachsen", seat: "Torgau", kind: "rural", population: 197673, areaKm2: 2028 },
];

const DISTRICTS_BY_RS = new Map(DISTRICTS.map((d) => [d.rs, d]));

export function getDistrict(rs: string): DistrictInfo | undefined {
  return DISTRICTS_BY_RS.get(rs);
}
