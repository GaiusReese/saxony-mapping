import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  LOCATION_IDS,
  LOCATIONS,
  bookingTitle,
  bookingsForNight,
  defaultServiceDate,
  formatDate,
  getLocation,
  nightTitle,
  parseDate,
} from "../src/floor.js";
import { missingSeats } from "../src/open-night.js";

describe("floor plan", () => {
  it("has 23 unique seat IDs from the lounge map", () => {
    assert.equal(LOCATIONS.length, 23);
    assert.equal(new Set(LOCATION_IDS).size, 23);
    assert.deepEqual(
      [...LOCATION_IDS].sort(),
      [
        "11",
        "12",
        "13",
        "14",
        "21",
        "22",
        "23",
        "24",
        "B1",
        "B10",
        "B11",
        "B12",
        "B13",
        "B14",
        "B2",
        "B3",
        "B4",
        "B5",
        "B6",
        "B7",
        "B8",
        "B9",
        "P1",
      ],
    );
  });

  it("covers bar, left lounge, right lounge, and private", () => {
    const bar = LOCATIONS.filter((location) => location.zone === "Bar");
    const left = LOCATIONS.filter((location) => location.zone === "Left Lounge");
    const right = LOCATIONS.filter((location) => location.zone === "Right Lounge");
    const priv = LOCATIONS.filter((location) => location.zone === "Private");
    assert.equal(bar.length, 14);
    assert.equal(left.length, 4);
    assert.equal(right.length, 4);
    assert.equal(priv.length, 1);
    assert.equal(getLocation("B5").position.includes("left corner"), true);
    assert.equal(getLocation("P1").type, "Private");
  });
});

describe("service dates", () => {
  it("parses YYYY-MM-DD and rejects junk", () => {
    assert.equal(parseDate("2026-08-20"), "2026-08-20");
    assert.throws(() => parseDate("08/20/2026"));
  });

  it("keeps pre-6am hours on the previous night", () => {
    assert.equal(defaultServiceDate(new Date(2026, 7, 21, 2, 15)), "2026-08-20");
    assert.equal(defaultServiceDate(new Date(2026, 7, 20, 18, 0)), "2026-08-20");
  });

  it("formats night and booking titles", () => {
    assert.match(nightTitle("2026-08-20"), /Aug 20, 2026/);
    assert.equal(bookingTitle("2026-08-20", "B1"), "2026-08-20 · B1");
    assert.equal(formatDate(new Date(2026, 7, 20)), "2026-08-20");
  });
});

describe("nightly floor sheet", () => {
  it("opens one booking per seat", () => {
    const rows = bookingsForNight("2026-08-20");
    assert.equal(rows.length, 23);
    assert.equal(rows[0].status, "Open");
    assert.equal(rows.find((row) => row.seat === "B1").zone, "Bar");
    assert.equal(rows.find((row) => row.seat === "11").type, "Table");
  });

  it("only creates seats that are not already on the sheet", () => {
    const missing = missingSeats(["2026-08-20 · B1", "2026-08-20 · P1"], "2026-08-20");
    assert.equal(missing.length, 21);
    assert.equal(missing.some((row) => row.seat === "B1"), false);
    assert.equal(missing.some((row) => row.seat === "14"), true);
  });
});
