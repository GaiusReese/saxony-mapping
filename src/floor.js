/**
 * Saxony lounge floor plan.
 * Seat IDs match the venue map: bar B1–B14, left 11–14, right 21–24, private P1.
 */

export const ZONES = Object.freeze({
  BAR: "Bar",
  LEFT: "Left Lounge",
  RIGHT: "Right Lounge",
  PRIVATE: "Private",
});

export const LOCATION_TYPES = Object.freeze({
  BAR: "Bar",
  TABLE: "Table",
  PRIVATE: "Private",
});

export const BOOKING_STATUSES = Object.freeze([
  { name: "Open", color: "gray" },
  { name: "Held", color: "yellow" },
  { name: "Confirmed", color: "blue" },
  { name: "Arrived", color: "purple" },
  { name: "Seated", color: "orange" },
  { name: "Closed", color: "green" },
  { name: "No-show", color: "red" },
  { name: "Cancelled", color: "brown" },
]);

export const DEFAULT_BOOKING_STATUS = "Open";

export const VIP_LEVELS = Object.freeze([
  { name: "Standard", color: "gray" },
  { name: "VIP", color: "yellow" },
  { name: "VVIP", color: "orange" },
  { name: "House", color: "green" },
]);

export const PROMOTER_STATUSES = Object.freeze([
  { name: "Active", color: "green" },
  { name: "Inactive", color: "gray" },
]);

export const NIGHT_STATUSES = Object.freeze([
  { name: "Upcoming", color: "blue" },
  { name: "Live", color: "green" },
  { name: "Closed", color: "gray" },
]);

export const NIGHT_TYPES = Object.freeze([
  { name: "Weeknight", color: "gray" },
  { name: "Weekend", color: "blue" },
  { name: "Private event", color: "purple" },
  { name: "Special", color: "orange" },
]);

/** @typedef {{ id: string, zone: string, type: string, sort: number, capacity: number, position: string }} Location */

/** @type {Location[]} */
export const LOCATIONS = Object.freeze([
  { id: "11", zone: ZONES.LEFT, type: LOCATION_TYPES.TABLE, sort: 101, capacity: 4, position: "Left lounge, top" },
  { id: "12", zone: ZONES.LEFT, type: LOCATION_TYPES.TABLE, sort: 102, capacity: 4, position: "Left lounge, upper" },
  { id: "13", zone: ZONES.LEFT, type: LOCATION_TYPES.TABLE, sort: 103, capacity: 4, position: "Left lounge, lower" },
  { id: "14", zone: ZONES.LEFT, type: LOCATION_TYPES.TABLE, sort: 104, capacity: 4, position: "Left lounge, bottom" },

  { id: "B1", zone: ZONES.BAR, type: LOCATION_TYPES.BAR, sort: 201, capacity: 2, position: "Bar left rail, top" },
  { id: "B2", zone: ZONES.BAR, type: LOCATION_TYPES.BAR, sort: 202, capacity: 2, position: "Bar left rail" },
  { id: "B3", zone: ZONES.BAR, type: LOCATION_TYPES.BAR, sort: 203, capacity: 2, position: "Bar left rail" },
  { id: "B4", zone: ZONES.BAR, type: LOCATION_TYPES.BAR, sort: 204, capacity: 2, position: "Bar left rail, above corner" },
  { id: "B5", zone: ZONES.BAR, type: LOCATION_TYPES.BAR, sort: 205, capacity: 2, position: "Bar bottom, left corner" },
  { id: "B6", zone: ZONES.BAR, type: LOCATION_TYPES.BAR, sort: 206, capacity: 2, position: "Bar bottom" },
  { id: "B7", zone: ZONES.BAR, type: LOCATION_TYPES.BAR, sort: 207, capacity: 2, position: "Bar bottom, center-left" },
  { id: "B8", zone: ZONES.BAR, type: LOCATION_TYPES.BAR, sort: 208, capacity: 2, position: "Bar bottom, center-right" },
  { id: "B9", zone: ZONES.BAR, type: LOCATION_TYPES.BAR, sort: 209, capacity: 2, position: "Bar bottom" },
  { id: "B10", zone: ZONES.BAR, type: LOCATION_TYPES.BAR, sort: 210, capacity: 2, position: "Bar bottom, right corner" },
  { id: "B11", zone: ZONES.BAR, type: LOCATION_TYPES.BAR, sort: 211, capacity: 2, position: "Bar right rail, above corner" },
  { id: "B12", zone: ZONES.BAR, type: LOCATION_TYPES.BAR, sort: 212, capacity: 2, position: "Bar right rail" },
  { id: "B13", zone: ZONES.BAR, type: LOCATION_TYPES.BAR, sort: 213, capacity: 2, position: "Bar right rail" },
  { id: "B14", zone: ZONES.BAR, type: LOCATION_TYPES.BAR, sort: 214, capacity: 2, position: "Bar right rail, top" },

  { id: "21", zone: ZONES.RIGHT, type: LOCATION_TYPES.TABLE, sort: 301, capacity: 4, position: "Right lounge, lower nook" },
  { id: "22", zone: ZONES.RIGHT, type: LOCATION_TYPES.TABLE, sort: 302, capacity: 4, position: "Right lounge, lower nook" },
  { id: "23", zone: ZONES.RIGHT, type: LOCATION_TYPES.TABLE, sort: 303, capacity: 4, position: "Right lounge, upper nook" },
  { id: "24", zone: ZONES.RIGHT, type: LOCATION_TYPES.TABLE, sort: 304, capacity: 4, position: "Right lounge, upper nook" },

  { id: "P1", zone: ZONES.PRIVATE, type: LOCATION_TYPES.PRIVATE, sort: 401, capacity: 8, position: "Far right private" },
]);

export const LOCATION_IDS = Object.freeze(LOCATIONS.map((location) => location.id));

export function getLocation(id) {
  return LOCATIONS.find((location) => location.id === id) ?? null;
}

/**
 * Hospitality service date: before 6:00 local time still belongs to the previous night.
 * Pass --date YYYY-MM-DD to override.
 */
export function defaultServiceDate(now = new Date()) {
  const date = new Date(now);
  if (date.getHours() < 6) {
    date.setDate(date.getDate() - 1);
  }
  return formatDate(date);
}

export function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(`Date must be YYYY-MM-DD, got: ${value}`);
  }
  return value;
}

export function nightTitle(serviceDate) {
  const [year, month, day] = serviceDate.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function bookingTitle(serviceDate, locationId) {
  return `${serviceDate} · ${locationId}`;
}

/**
 * One booking row per seat for a given night. Staff fill client/promoter/status live.
 */
export function bookingsForNight(serviceDate, locations = LOCATIONS) {
  return locations.map((location) => ({
    title: bookingTitle(serviceDate, location.id),
    seat: location.id,
    date: serviceDate,
    zone: location.zone,
    type: location.type,
    sort: location.sort,
    capacity: location.capacity,
    status: DEFAULT_BOOKING_STATUS,
    partySize: null,
  }));
}
