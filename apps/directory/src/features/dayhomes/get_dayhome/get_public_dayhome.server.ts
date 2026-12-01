import type { GetDayhomeResponse } from "../get_dayhome.fn.ts";
import publicListings from "./public_listings.json";

const listings = publicListings as Record<string, GetDayhomeResponse>;

export function getPublicDayhome(id: string): GetDayhomeResponse | undefined {
  return Object.hasOwn(listings, id) ? listings[id] : undefined;
}
