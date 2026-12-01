import "dotenv/config.js";
import { createDatabase } from "@dayhome/db/client";
import { readFile } from "node:fs/promises";
import z from "zod";
import {
  type DirectoryExportRow,
  writeDirectorySnapshot,
} from "./write_directory_snapshot.ts";

const database = createDatabase(z.url().parse(process.env.DATABASE_URL));
const query = await readFile(
  new URL("./export_directory.sql", import.meta.url),
  "utf8",
);
const rows = await database.$client
  .unsafe<DirectoryExportRow[]>(query)
  .finally(() => database.$client.end());

await writeDirectorySnapshot(rows);
