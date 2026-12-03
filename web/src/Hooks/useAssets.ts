
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createAsset,
  deleteAsset,
  getAssets,
  updateAsset,
  type GetAssetsParams,
} from "@/lib/api/assets";

export function useAssets(params: GetAssetsParams = {}) {
  return useQuery({
    queryKey: ["assets", params],
    queryFn: () => getAssets(params),
  });
}

export function useAssetMutations() {
  const queryClient = useQueryClient();

  const create = useMutation({
    mutationFn: createAsset,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assets"] });
    },
  });

  const update = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof updateAsset>[1] }) =>
      updateAsset(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assets"] });
    },
  });

  const remove = useMutation({
    mutationFn: deleteAsset,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assets"] });
    },
  });

  return { create, update, remove };
}
