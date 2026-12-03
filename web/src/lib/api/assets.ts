
import { apiRequest } from "./client";
import type {
  Asset,
  AssetListResponse,
  AssetPagination,
  CreateAssetInput,
  UpdateAssetInput,
} from "./asset.types";

export interface GetAssetsParams {
  page?: number;
  pageSize?: number;
  search?: string;
  assetType?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface GetAssetsResult {
  items: Asset[];
  pagination: AssetPagination;
}

export async function getAssets(
  params: GetAssetsParams = {}
): Promise<GetAssetsResult> {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      query.set(key, String(value));
    }
  });

  const response = await apiRequest<AssetListResponse>(
    `/api/assets?${query.toString()}`
  );

  return {
    items: response.data,
    pagination: response.pagination,
  };
}

export async function createAsset(
  payload: CreateAssetInput
): Promise<Asset> {
  const response = await apiRequest<{ data: Asset }>(
    "/api/assets",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );

  return response.data;
}

export async function updateAsset(
  id: string,
  payload: UpdateAssetInput
): Promise<Asset> {
  const response = await apiRequest<{ data: Asset }>(
    `/api/assets/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );

  return response.data;
}

export async function deleteAsset(id: string): Promise<void> {
  await apiRequest(`/api/assets/${id}`, {
    method: "DELETE",
  });
}
