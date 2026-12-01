import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getPublicDayhomeFn } from "./get_public_dayhome.fn.ts";
import { dayhomeKeys } from "@/features/dayhomes/query_keys";

export function useGetDayhome(id?: string) {
  const getDayhome = useServerFn(getPublicDayhomeFn);

  return useQuery({
    enabled: !!id,
    queryKey: dayhomeKeys.detail(id),
    queryFn: async () => {
      if (!id) return;
      return await getDayhome({ data: { id } });
    },
  });
}
