import { randomUUID } from "node:crypto";
import { rename, rm, writeFile } from "node:fs/promises";
import { SEO_META } from "../src/config/seo_meta.ts";
import { ListDayhomesSchema } from "../src/features/dayhomes/dayhome_map/list_dayhomes_schema.ts";
import type { GetDayhomeResponse } from "../src/features/dayhomes/get_dayhome.fn.ts";
import { generateSitemap } from "../src/lib/utils/sitemap.tsx";

export type DirectoryExportRow = {
  listing: GetDayhomeResponse;
  lastmod: string | null;
  on_map: boolean;
};

export async function writeDirectorySnapshot(rows: DirectoryExportRow[]) {
  const markers = ListDayhomesSchema.parse(
    rows
      .filter((row) => row.on_map)
      .slice(0, 1000)
      .map((row) => row.listing),
  );
  const listings = rows.map(
    ({ listing }) => `${JSON.stringify(listing.id)}:${JSON.stringify(listing)}`,
  );
  const sitemap = generateSitemap(
    rows.map(({ listing, lastmod }) => ({
      loc: `${SEO_META.url}/directory/${listing.id}`,
      lastmod: lastmod ?? undefined,
    })),
  );

  const files = [
    [
      "../public/map.json",
      `[\n${markers.map((marker) => JSON.stringify(marker)).join(",\n")}\n]\n`,
    ],
    [
      "../src/features/dayhomes/get_dayhome/public_listings.json",
      `{\n${listings.join(",\n")}\n}\n`,
    ],
    [
      "../public/sitemap.xml",
      `${sitemap.replaceAll("</url><url>", "</url>\n<url>")}\n`,
    ],
  ].map(([path, content]) => {
    const output = new URL(path, import.meta.url);
    const temporary = new URL(`./.directory_${randomUUID()}.tmp`, output);
    return { output, temporary, content };
  });

  try {
    for (const { temporary, content } of files) {
      await writeFile(temporary, content);
    }
    for (const { temporary, output } of files) {
      await rename(temporary, output);
    }
  } finally {
    await Promise.all(
      files.map(({ temporary }) => rm(temporary, { force: true })),
    );
  }

  console.info(
    `Exported ${rows.length} listings and ${markers.length} map markers.`,
  );
}
