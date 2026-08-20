import { mkdirSync, writeFileSync } from "node:fs";
import { bookingsForNight, defaultServiceDate, LOCATIONS } from "./floor.js";

function csvEscape(value) {
  const text = value == null ? "" : String(value);
  if (/[",\n]/.test(text)) return `"${text.replaceAll('"', '""')}"`;
  return text;
}

function toCsv(headers, rows) {
  const lines = [headers.join(",")];
  for (const row of rows) {
    lines.push(headers.map((header) => csvEscape(row[header])).join(","));
  }
  return `${lines.join("\n")}\n`;
}

export function locationsCsv() {
  return toCsv(["Seat", "Zone", "Type", "Position", "Sort", "Capacity", "Active", "Notes"], LOCATIONS.map((location) => ({
    Seat: location.id,
    Zone: location.zone,
    Type: location.type,
    Position: location.position,
    Sort: location.sort,
    Capacity: location.capacity,
    Active: "Yes",
    Notes: "",
  })));
}

export function clientsCsv() {
  return toCsv(
    ["Name", "Phone", "Email", "Instagram", "VIP", "Preferences", "Tags", "First visit", "Notes"],
    [
      {
        Name: "Example Guest",
        Phone: "",
        Email: "",
        Instagram: "",
        VIP: "Standard",
        Preferences: "Replace this row with real guests, or delete it.",
        Tags: "Regular",
        "First visit": "",
        Notes: "",
      },
    ],
  );
}

export function promotersCsv() {
  return toCsv(
    ["Name", "Phone", "Instagram", "Email", "Company", "Status", "Commission notes", "Notes"],
    [
      {
        Name: "Example Promoter",
        Phone: "",
        Instagram: "",
        Email: "",
        Company: "",
        Status: "Active",
        "Commission notes": "Replace this row with real promoters, or delete it.",
        Notes: "",
      },
    ],
  );
}

export function bookingsCsv(serviceDate = defaultServiceDate()) {
  return toCsv(
    ["Seat", "Date", "Status", "Zone", "Type", "Party size", "Walk-in", "Min spend", "Spend", "Arrival", "Notes", "Client", "Promoter"],
    bookingsForNight(serviceDate).map((booking) => ({
      Seat: booking.title,
      Date: booking.date,
      Status: booking.status,
      Zone: booking.zone,
      Type: booking.type,
      "Party size": "",
      "Walk-in": "No",
      "Min spend": "",
      Spend: "",
      Arrival: "",
      Notes: "",
      Client: "",
      Promoter: "",
    })),
  );
}

export function writeCsvFiles(directory = "csv", serviceDate = defaultServiceDate()) {
  mkdirSync(directory, { recursive: true });
  const files = {
    "locations.csv": locationsCsv(),
    "clients.csv": clientsCsv(),
    "promoters.csv": promotersCsv(),
    "bookings.csv": bookingsCsv(serviceDate),
  };
  for (const [name, contents] of Object.entries(files)) {
    writeFileSync(`${directory}/${name}`, contents);
  }
  return Object.keys(files).map((name) => `${directory}/${name}`);
}

const invokedDirectly = process.argv[1]?.endsWith("export-csv.js");
if (invokedDirectly) {
  const files = writeCsvFiles();
  console.log(`Wrote ${files.join(", ")}`);
}
