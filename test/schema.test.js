import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bookingsCsv, clientsCsv, locationsCsv, promotersCsv } from "../src/export-csv.js";
import {
  bookingRelations,
  bookingsProperties,
  clientsProperties,
  locationsProperties,
  nightsProperties,
  occupancyFormula,
  promotersProperties,
} from "../src/schema.js";

describe("notion schemas", () => {
  it("give every database a title property", () => {
    assert.ok(locationsProperties().Seat.title);
    assert.ok(clientsProperties().Name.title);
    assert.ok(promotersProperties().Name.title);
    assert.ok(nightsProperties().Night.title);
    assert.ok(bookingsProperties().Seat.title);
  });

  it("includes live-edit booking fields for staff", () => {
    const bookings = bookingsProperties();
    for (const field of ["Status", "Zone", "Notes", "Spend", "Host", "Last edited by"]) {
      assert.ok(bookings[field], `missing ${field}`);
    }
    assert.ok(occupancyFormula().Occupancy.formula.expression.includes("Client"));
  });

  it("wires bookings to the other four databases", () => {
    const relations = bookingRelations({
      locationsDs: "loc",
      clientsDs: "cli",
      promotersDs: "pro",
      nightsDs: "nite",
    });
    assert.equal(relations.Location.relation.data_source_id, "loc");
    assert.equal(relations.Client.relation.type, "dual_property");
    assert.equal(relations.Promoter.relation.data_source_id, "pro");
    assert.equal(relations.Night.relation.data_source_id, "nite");
  });
});

describe("csv templates", () => {
  it("exports all 23 locations", () => {
    const lines = locationsCsv().trim().split("\n");
    assert.equal(lines.length, 24);
    assert.match(locationsCsv(), /^P1,/m);
    assert.match(clientsCsv(), /Name,Phone,Email/);
    assert.match(promotersCsv(), /Status/);
    assert.match(bookingsCsv("2026-08-20"), /2026-08-20 · B7/);
  });
});
