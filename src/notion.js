import { readFileSync } from "node:fs";
import { Client } from "@notionhq/client";

const NOTION_VERSION = "2025-09-03";

export function loadEnvFile(filePath = ".env") {
  try {
    const text = readFileSync(filePath, "utf8");
    for (const line of text.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let value = trimmed.slice(eq + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (process.env[key] === undefined) process.env[key] = value;
    }
  } catch {
    // Local .env is optional.
  }
}

export function normalizeNotionId(value) {
  if (!value) return value;
  const hex = String(value).replace(/-/g, "").match(/[0-9a-fA-F]{32}/);
  if (!hex) return value.trim();
  const id = hex[0].toLowerCase();
  return `${id.slice(0, 8)}-${id.slice(8, 12)}-${id.slice(12, 16)}-${id.slice(16, 20)}-${id.slice(20)}`;
}

export function createNotionClient(token = process.env.NOTION_TOKEN) {
  if (!token) {
    throw new Error(
      "NOTION_TOKEN is missing. Create an internal Notion connection and put the token in .env or the environment.",
    );
  }
  return new Client({
    auth: token,
    notionVersion: NOTION_VERSION,
  });
}

export function title(content) {
  return { title: [{ type: "text", text: { content: String(content) } }] };
}

export function richText(content) {
  if (!content) return { rich_text: [] };
  return { rich_text: [{ type: "text", text: { content: String(content) } }] };
}

export function select(name) {
  return name ? { select: { name } } : { select: null };
}

export function number(value) {
  return { number: value == null || value === "" ? null : Number(value) };
}

export function date(start) {
  return start ? { date: { start } } : { date: null };
}

export function checkbox(value) {
  return { checkbox: Boolean(value) };
}

export function relation(ids) {
  const list = Array.isArray(ids) ? ids : ids ? [ids] : [];
  return { relation: list.filter(Boolean).map((id) => ({ id })) };
}

export function heading(content, level = 2) {
  const key = `heading_${level}`;
  return {
    type: key,
    [key]: {
      rich_text: [{ type: "text", text: { content } }],
    },
  };
}

export function bullet(content) {
  return {
    type: "bulleted_list_item",
    bulleted_list_item: {
      rich_text: [{ type: "text", text: { content } }],
    },
  };
}

export function callout(content, emoji = "💡") {
  return {
    type: "callout",
    callout: {
      icon: { type: "emoji", emoji },
      rich_text: [{ type: "text", text: { content } }],
    },
  };
}

export function divider() {
  return { type: "divider", divider: {} };
}

export function paragraph(content) {
  return {
    type: "paragraph",
    paragraph: {
      rich_text: [{ type: "text", text: { content } }],
    },
  };
}

export async function sleep(ms) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

export async function withRateLimit(fn, delayMs = 350) {
  const result = await fn();
  await sleep(delayMs);
  return result;
}

export function dataSourceIdFromDatabase(database) {
  const id = database?.data_sources?.[0]?.id;
  if (!id) {
    throw new Error("Notion database response did not include a data source id.");
  }
  return id;
}

export async function createDatabase(notion, { parentPageId, titleText, icon, description, properties }) {
  const database = await notion.databases.create({
    parent: { type: "page_id", page_id: parentPageId },
    title: [{ type: "text", text: { content: titleText } }],
    icon: icon ? { type: "emoji", emoji: icon } : undefined,
    description: description
      ? [{ type: "text", text: { content: description } }]
      : undefined,
    initial_data_source: { properties },
  });
  return {
    databaseId: database.id,
    dataSourceId: dataSourceIdFromDatabase(database),
    url: database.url,
    raw: database,
  };
}

export async function createRow(notion, dataSourceId, properties) {
  return notion.pages.create({
    parent: { type: "data_source_id", data_source_id: dataSourceId },
    properties,
  });
}

export async function queryAll(notion, dataSourceId, body = {}) {
  const results = [];
  let cursor;
  do {
    const page = await notion.dataSources.query({
      data_source_id: dataSourceId,
      start_cursor: cursor,
      ...body,
    });
    results.push(...page.results);
    cursor = page.has_more ? page.next_cursor : undefined;
  } while (cursor);
  return results;
}

export function titlePlainText(page) {
  const property = Object.values(page.properties || {}).find((item) => item.type === "title");
  return (property?.title || []).map((part) => part.plain_text).join("").trim();
}

export function findRelationPropertyName(dataSource, targetDataSourceId) {
  for (const [name, property] of Object.entries(dataSource.properties || {})) {
    if (property.type === "relation" && property.relation?.data_source_id === targetDataSourceId) {
      return name;
    }
  }
  return null;
}
