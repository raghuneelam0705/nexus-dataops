export type AssetType =
  | "DATABASE"
  | "FILE"
  | "OBJECT_STORAGE"
  | "TABLE"
  | "DATA_WAREHOUSE"
  | "API_DATA_SOURCE"
  | "STREAM";

export type AssetStatus =
  | "ACTIVE"
  | "INACTIVE"
  | "ARCHIVED";

export interface DataAsset {
  id: string;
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