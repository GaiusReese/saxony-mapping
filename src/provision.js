import { LOCATIONS, defaultServiceDate, nightTitle } from "./floor.js";
import { saveWorkspaceIds } from "./ids.js";
import {
  bullet,
  callout,
  checkbox,
  createDatabase,
  createNotionClient,
  createRow,
  divider,
  findRelationPropertyName,
  heading,
  loadEnvFile,
  normalizeNotionId,
  number,
  paragraph,
  richText,
  select,
  title,
  withRateLimit,
} from "./notion.js";
import {
  bookingRelations,
  bookingsProperties,
  clientRollups,
  clientsProperties,
  locationsProperties,
  nightRollups,
  nightsProperties,
  occupancyFormula,
  promoterRollups,
  promotersProperties,
} from "./schema.js";
import { openNight } from "./open-night.js";

loadEnvFile();

function argValue(flag) {
  const index = process.argv.indexOf(flag);
  if (index === -1) return undefined;
  return process.argv[index + 1];
}

function hasFlag(flag) {
  return process.argv.includes(flag);
}

export async function provisionWorkspace({
  notion,
  parentPageId,
  openSampleNight = true,
  serviceDate = defaultServiceDate(),
}) {
  if (!parentPageId) {
    throw new Error(
      "NOTION_PARENT_PAGE_ID is missing. Create or open a Notion page, share it with your connection, and pass its ID.",
    );
  }

  const home = await withRateLimit(() =>
    notion.pages.create({
      parent: { type: "page_id", page_id: parentPageId },
      icon: { type: "emoji", emoji: "🍸" },
      properties: {
        title: {
          title: [{ type: "text", text: { content: "Saxony Lounge Ops" } }],
        },
      },
    }),
  );

  await withRateLimit(() =>
    notion.blocks.children.append({
      block_id: home.id,
      children: homePageBlocks(),
    }),
  );

  const locations = await withRateLimit(() =>
    createDatabase(notion, {
      parentPageId: home.id,
      titleText: "Locations",
      icon: "🗺️",
      description: "Fixed floor plan. Do not create extra seats unless the room changes.",
      properties: locationsProperties(),
    }),
  );

  const clients = await withRateLimit(() =>
    createDatabase(notion, {
      parentPageId: home.id,
      titleText: "Clients",
      icon: "👤",
      description: "Guest profiles that persist across nights.",
      properties: clientsProperties(),
    }),
  );

  const promoters = await withRateLimit(() =>
    createDatabase(notion, {
      parentPageId: home.id,
      titleText: "Promoters",
      icon: "🎤",
      description: "Promoters and bookers who fill the room.",
      properties: promotersProperties(),
    }),
  );

  const nights = await withRateLimit(() =>
    createDatabase(notion, {
      parentPageId: home.id,
      titleText: "Nights",
      icon: "🌙",
      description: "One row per service date. Open a night to generate the 23-seat floor.",
      properties: nightsProperties(),
    }),
  );

  const bookings = await withRateLimit(() =>
    createDatabase(notion, {
      parentPageId: home.id,
      titleText: "Bookings",
      icon: "📋",
      description: "Live floor sheet. One row per seat per night. Staff edit this during service.",
      properties: {
        ...bookingsProperties(),
        ...bookingRelations({
          locationsDs: locations.dataSourceId,
          clientsDs: clients.dataSourceId,
          promotersDs: promoters.dataSourceId,
          nightsDs: nights.dataSourceId,
        }),
      },
    }),
  );

  await withRateLimit(() =>
    notion.dataSources.update({
      data_source_id: bookings.dataSourceId,
      properties: occupancyFormula(),
    }),
  );

  await renameReverseRelations(notion, {
    bookingsDs: bookings.dataSourceId,
    targets: [
      { dataSourceId: locations.dataSourceId, name: "Bookings" },
      { dataSourceId: clients.dataSourceId, name: "Bookings" },
      { dataSourceId: promoters.dataSourceId, name: "Bookings" },
      { dataSourceId: nights.dataSourceId, name: "Bookings" },
    ],
  });

  await withRateLimit(() =>
    notion.dataSources.update({
      data_source_id: clients.dataSourceId,
      properties: clientRollups(),
    }),
  );
  await withRateLimit(() =>
    notion.dataSources.update({
      data_source_id: promoters.dataSourceId,
      properties: promoterRollups(),
    }),
  );
  await withRateLimit(() =>
    notion.dataSources.update({
      data_source_id: nights.dataSourceId,
      properties: nightRollups(),
    }),
  );

  const locationPages = {};
  for (const location of LOCATIONS) {
    const page = await withRateLimit(() =>
      createRow(notion, locations.dataSourceId, {
        Seat: title(location.id),
        Zone: select(location.zone),
        Type: select(location.type),
        Position: richText(location.position),
        Sort: number(location.sort),
        Capacity: number(location.capacity),
        Active: checkbox(true),
      }),
    );
    locationPages[location.id] = page.id;
  }

  await withRateLimit(() =>
    notion.pages.create({
      parent: { type: "page_id", page_id: home.id },
      icon: { type: "emoji", emoji: "📖" },
      properties: {
        title: {
          title: [{ type: "text", text: { content: "How we run a night" } }],
        },
      },
      children: playbookBlocks(),
    }),
  );

  await withRateLimit(() =>
    notion.pages.create({
      parent: { type: "page_id", page_id: home.id },
      icon: { type: "emoji", emoji: "🔐" },
      properties: {
        title: {
          title: [{ type: "text", text: { content: "Who can edit what" } }],
        },
      },
      children: permissionsBlocks(),
    }),
  );

  const ids = {
    createdAt: new Date().toISOString(),
    homePageId: home.id,
    homeUrl: home.url,
    databases: {
      locations,
      clients,
      promoters,
      nights,
      bookings,
    },
    locationPages,
  };
  // Strip bulky raw API payloads before saving.
  for (const key of Object.keys(ids.databases)) {
    const entry = ids.databases[key];
    ids.databases[key] = {
      databaseId: entry.databaseId,
      dataSourceId: entry.dataSourceId,
      url: entry.url,
    };
  }
  saveWorkspaceIds(ids);

  let sampleNight = null;
  if (openSampleNight) {
    sampleNight = await openNight({
      notion,
      ids,
      serviceDate,
      nightStatus: "Upcoming",
    });
  }

  return { ids, home, sampleNight };
}

async function renameReverseRelations(notion, { bookingsDs, targets }) {
  for (const target of targets) {
    const dataSource = await withRateLimit(() =>
      notion.dataSources.retrieve({ data_source_id: target.dataSourceId }),
    );
    const currentName = findRelationPropertyName(dataSource, bookingsDs);
    if (!currentName || currentName === target.name) continue;
    await withRateLimit(() =>
      notion.dataSources.update({
        data_source_id: target.dataSourceId,
        properties: {
          [currentName]: { name: target.name },
        },
      }),
    );
  }
}

function homePageBlocks() {
  return [
    callout(
      "This is the Saxony floor, guest book, promoter list, and nightly seating sheet. Staff edit Bookings during service. History stays in Nights and Bookings.",
      "🍸",
    ),
    heading("Each night", 2),
    bullet("Open the Nights database and confirm today’s row, or run npm run open-night."),
    bullet("Work in Bookings filtered to that date — all 23 seats are already there."),
    bullet("Link a Client and Promoter, then move Status from Open → Confirmed → Seated → Closed."),
    bullet("Add a new guest or promoter from the relation picker if they are not in the CRM yet."),
    heading("Databases", 2),
    bullet("Locations — the 23 seats from the floor plan. Treat this as the room map."),
    bullet("Clients — names, contact, VIP level, preferences, visit history."),
    bullet("Promoters — who booked the table, with booking counts over time."),
    bullet("Nights — one service date. Use this to look back at a specific evening."),
    bullet("Bookings — the live floor. One row per seat per night."),
    divider(),
    paragraph(
      "Share the Saxony Lounge Ops page with the people who should work the floor. See “Who can edit what” for the permission split between managers and night staff.",
    ),
  ];
}

function playbookBlocks() {
  return [
    heading("Before doors", 2),
    bullet(`Confirm the night exists (example title: ${nightTitle(defaultServiceDate())}).`),
    bullet("Every seat from 11–14, B1–B14, 21–24, and P1 should already be on the sheet."),
    bullet("Pre-assign Holds and Confirmed tables from the host stand."),
    heading("During service", 2),
    bullet("Staff with edit access update Status, Party size, Arrival, Spend, and Notes in place."),
    bullet("Walk-ins: check Walk-in, pick or create the Client, leave Promoter empty unless someone claimed them."),
    bullet("If a guest moves seats, update the Booking row for the new seat and mark the old seat Open or Closed."),
    heading("After last call", 2),
    bullet("Close remaining occupied seats. Mark no-shows. Capture spend if you track it."),
    bullet("Set the Night status to Closed. Do not delete rows — history is the point."),
  ];
}

function permissionsBlocks() {
  return [
    callout(
      "Notion permissions are page-based. Share this workspace page, then tighten databases you do not want door staff to restructure.",
      "🔐",
    ),
    heading("Managers / owners", 2),
    bullet("Full access on Saxony Lounge Ops."),
    bullet("Can add properties, archive nights, and manage Clients and Promoters."),
    heading("Night staff (hosts, floor, managers on duty)", 2),
    bullet("Can edit on Bookings and Nights — they need to change status and notes live."),
    bullet("Can edit content on Clients and Promoters so they can add a new guest without changing columns."),
    bullet("Do not give Full access. That allows deleting databases and changing the schema."),
    heading("Promoters / outside bookers", 2),
    bullet("Do not share the live floor by default. Notion cannot hide other promoters’ tables on a free or plus plan."),
    bullet("If a promoter needs a list, duplicate a filtered view onto a separate page and share only that page."),
    heading("How to invite", 2),
    bullet("Open Saxony Lounge Ops → Share → invite by email as Can edit (staff) or Full access (owners)."),
    bullet("Turn on “Share to web” only if you intend a public view. Guest data should stay in the workspace."),
  ];
}

async function main() {
  const parentPageId = normalizeNotionId(
    argValue("--parent") || process.env.NOTION_PARENT_PAGE_ID,
  );
  const skipNight = hasFlag("--skip-night");
  const serviceDate = argValue("--date") || defaultServiceDate();
  const notion = createNotionClient();

  console.log("Creating Saxony Lounge Ops in Notion…");
  const result = await provisionWorkspace({
    notion,
    parentPageId,
    openSampleNight: !skipNight,
    serviceDate,
  });
  console.log(`Home: ${result.home.url}`);
  console.log("IDs saved to workspace-ids.json");
  if (result.sampleNight) {
    console.log(`Opened night ${result.sampleNight.serviceDate} with ${result.sampleNight.created} seats.`);
  }
}

const invokedDirectly = process.argv[1]?.endsWith("provision.js");
if (invokedDirectly) {
  main().catch((error) => {
    console.error(error.message || error);
    process.exitCode = 1;
  });
}
