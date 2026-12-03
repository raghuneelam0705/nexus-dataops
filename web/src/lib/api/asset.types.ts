
import type { AssetStatus, AssetType } from "@/types";

export interface Asset {
  _id: string;
  name: string;
  description: string;
  assetType: AssetType;
  sourceSystem: string;
  storageLocation: string;
  format: string;
  sizeBytes: number;
  status: AssetStatus;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AssetPagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface AssetListResponse {
  success: boolean;
  data: Asset[];
  pagination: AssetPagination;
}

export interface AssetResponse {
  success: boolean;
  message?: string;
  data: Asset;
}

export interface CreateAssetInput {
  name: string;
  assetType: AssetType;
  description?: string;
  sourceSystem?: string;
  storageLocation?: string;
  format?: string;
  sizeBytes?: number;
  status?: AssetStatus;
  tags?: string[];
}

export type UpdateAssetInput = Partial<CreateAssetInput>;
