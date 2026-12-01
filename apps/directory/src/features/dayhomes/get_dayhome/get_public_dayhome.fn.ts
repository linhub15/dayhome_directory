import { createServerFn } from "@tanstack/react-start";
import z from "zod";
import { pattern } from "@/lib/utils/nanoid";
import { getPublicDayhome } from "./get_public_dayhome.server.ts";

export const getPublicDayhomeFn = createServerFn({ method: "GET" })
  .validator(z.object({ id: z.nanoid({ pattern }) }))
  .handler(({ data }) => getPublicDayhome(data.id));
