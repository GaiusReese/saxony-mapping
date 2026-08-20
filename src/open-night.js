import {
  LOCATIONS,
  bookingsForNight,
  defaultServiceDate,
  nightTitle,
  parseDate,
} from "./floor.js";
import { requireWorkspaceIds } from "./ids.js";
import {
  createNotionClient,
  createRow,
  date,
  loadEnvFile,
  number,
  queryAll,
  relation,
  select,
  title,
  titlePlainText,
  withRateLimit,
} from "./notion.js";

loadEnvFile();

function argValue(flag) {
  const index = process.argv.indexOf(flag);
  if (index === -1) return undefined;
  return process.argv[index + 1];
}

export async function findNight(notion, nightsDs, serviceDate) {
  const rows = await queryAll(notion, nightsDs, {
    filter: {
      property: "Date",
      date: { equals: serviceDate },
    },
  });
  return rows[0] ?? null;
}

export async function ensureNight(notion, nightsDs, serviceDate, status = "Live") {
  const existing = await findNight(notion, nightsDs, serviceDate);
  if (existing) return existing;
  return createRow(notion, nightsDs, {
    Night: title(nightTitle(serviceDate)),
    Date: date(serviceDate),
    Status: select(status),
  });
}

export function missingSeats(existingTitles, serviceDate, locations = LOCATIONS) {
  const have = new Set(existingTitles);
  return bookingsForNight(serviceDate, locations).filter((booking) => !have.has(booking.title));
}

export async function openNight({
  notion,
  ids,
  serviceDate,
  nightStatus = "Live",
}) {
  const bookingsDs = ids.databases.bookings.dataSourceId;
  const nightsDs = ids.databases.nights.dataSourceId;
  const night = await withRateLimit(() => ensureNight(notion, nightsDs, serviceDate, nightStatus));

  const existing = await queryAll(notion, bookingsDs, {
    filter: {
      property: "Date",
      date: { equals: serviceDate },
    },
  });
  const existingTitles = existing.map(titlePlainText);
  const toCreate = missingSeats(existingTitles, serviceDate);

  for (const booking of toCreate) {
    const locationPageId = ids.locationPages[booking.seat];
    await withRateLimit(() =>
      createRow(notion, bookingsDs, {
        Seat: title(booking.title),
        Date: date(booking.date),
        Status: select(booking.status),
        Zone: select(booking.zone),
        Type: select(booking.type),
        Sort: number(booking.sort),
        Location: relation(locationPageId),
        Night: relation(night.id),
      }),
    );
  }

  return {
    serviceDate,
    nightId: night.id,
    created: toCreate.length,
    alreadyOpen: existing.length,
    total: existing.length + toCreate.length,
  };
}

async function main() {
  const serviceDate = parseDate(argValue("--date") || defaultServiceDate());
  const ids = requireWorkspaceIds();
  const notion = createNotionClient();
  console.log(`Opening night ${serviceDate}…`);
  const result = await openNight({ notion, ids, serviceDate });
  console.log(
    `Night ${result.serviceDate}: created ${result.created} seat rows (${result.alreadyOpen} already existed, ${result.total} total).`,
  );
  console.log(`Bookings: ${ids.databases.bookings.url}`);
}

const invokedDirectly = process.argv[1]?.endsWith("open-night.js");
if (invokedDirectly) {
  main().catch((error) => {
    console.error(error.message || error);
    process.exitCode = 1;
  });
}
