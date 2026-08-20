import {
  BOOKING_STATUSES,
  LOCATION_TYPES,
  NIGHT_STATUSES,
  NIGHT_TYPES,
  PROMOTER_STATUSES,
  VIP_LEVELS,
  ZONES,
} from "./floor.js";

function selectOptions(options) {
  return { select: { options: options.map(({ name, color }) => ({ name, color })) } };
}

export function locationsProperties() {
  return {
    Seat: { title: {} },
    Zone: selectOptions(Object.values(ZONES).map((name) => ({ name, color: zoneColor(name) }))),
    Type: selectOptions([
      { name: LOCATION_TYPES.BAR, color: "yellow" },
      { name: LOCATION_TYPES.TABLE, color: "blue" },
      { name: LOCATION_TYPES.PRIVATE, color: "purple" },
    ]),
    Position: { rich_text: {} },
    Sort: { number: { format: "number" } },
    Capacity: { number: { format: "number" } },
    Active: { checkbox: {} },
    Notes: { rich_text: {} },
  };
}

export function clientsProperties() {
  return {
    Name: { title: {} },
    Phone: { phone_number: {} },
    Email: { email: {} },
    Instagram: { rich_text: {} },
    VIP: selectOptions(VIP_LEVELS),
    Preferences: { rich_text: {} },
    Tags: {
      multi_select: {
        options: [
          { name: "Birthday", color: "pink" },
          { name: "Regular", color: "green" },
          { name: "Industry", color: "blue" },
          { name: "Press", color: "purple" },
          { name: "Do not sit", color: "red" },
        ],
      },
    },
    "First visit": { date: {} },
    Notes: { rich_text: {} },
  };
}

export function promotersProperties() {
  return {
    Name: { title: {} },
    Phone: { phone_number: {} },
    Instagram: { rich_text: {} },
    Email: { email: {} },
    Company: { rich_text: {} },
    Status: selectOptions(PROMOTER_STATUSES),
    "Commission notes": { rich_text: {} },
    Notes: { rich_text: {} },
  };
}

export function nightsProperties() {
  return {
    Night: { title: {} },
    Date: { date: {} },
    Type: selectOptions(NIGHT_TYPES),
    Status: selectOptions(NIGHT_STATUSES),
    Theme: { rich_text: {} },
    "Manager notes": { rich_text: {} },
  };
}

export function bookingsProperties() {
  return {
    Seat: { title: {} },
    Date: { date: {} },
    Status: selectOptions(BOOKING_STATUSES),
    Zone: selectOptions(Object.values(ZONES).map((name) => ({ name, color: zoneColor(name) }))),
    Type: selectOptions([
      { name: LOCATION_TYPES.BAR, color: "yellow" },
      { name: LOCATION_TYPES.TABLE, color: "blue" },
      { name: LOCATION_TYPES.PRIVATE, color: "purple" },
    ]),
    "Party size": { number: { format: "number" } },
    "Walk-in": { checkbox: {} },
    "Min spend": { number: { format: "dollar" } },
    Spend: { number: { format: "dollar" } },
    Arrival: { rich_text: {} },
    Notes: { rich_text: {} },
    Host: { people: {} },
    Sort: { number: { format: "number" } },
    "Last edited": { last_edited_time: {} },
    "Last edited by": { last_edited_by: {} },
  };
}

export function bookingRelations({ locationsDs, clientsDs, promotersDs, nightsDs }) {
  return {
    Location: dualRelation(locationsDs),
    Client: dualRelation(clientsDs),
    Promoter: dualRelation(promotersDs),
    Night: dualRelation(nightsDs),
  };
}

export function occupancyFormula() {
  return {
    Occupancy: {
      formula: {
        expression: 'if(empty(prop("Client")), "Open", "Booked")',
      },
    },
  };
}

export function clientRollups() {
  return {
    Visits: {
      rollup: {
        relation_property_name: "Bookings",
        rollup_property_name: "Seat",
        function: "count",
      },
    },
    "Last visit": {
      rollup: {
        relation_property_name: "Bookings",
        rollup_property_name: "Date",
        function: "latest_date",
      },
    },
    "Lifetime spend": {
      rollup: {
        relation_property_name: "Bookings",
        rollup_property_name: "Spend",
        function: "sum",
      },
    },
  };
}

export function promoterRollups() {
  return {
    "Nights booked": {
      rollup: {
        relation_property_name: "Bookings",
        rollup_property_name: "Seat",
        function: "count",
      },
    },
    "Last booking": {
      rollup: {
        relation_property_name: "Bookings",
        rollup_property_name: "Date",
        function: "latest_date",
      },
    },
  };
}

export function nightRollups() {
  return {
    Covers: {
      rollup: {
        relation_property_name: "Bookings",
        rollup_property_name: "Party size",
        function: "sum",
      },
    },
  };
}

function dualRelation(dataSourceId) {
  return {
    relation: {
      data_source_id: dataSourceId,
      type: "dual_property",
      dual_property: {},
    },
  };
}

function zoneColor(zone) {
  switch (zone) {
    case ZONES.BAR:
      return "yellow";
    case ZONES.LEFT:
      return "blue";
    case ZONES.RIGHT:
      return "green";
    case ZONES.PRIVATE:
      return "purple";
    default:
      return "default";
  }
}
