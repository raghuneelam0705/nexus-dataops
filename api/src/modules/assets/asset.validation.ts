
import { z } from "zod";
import { ASSET_STATUSES, ASSET_TYPES } from "./asset.model.js";

const assetFields = {
  name: z.string().trim().min(2).max(150),
  description: z.string().trim().max(1000).optional(),
  assetType: z.enum(ASSET_TYPES),
  sourceSystem: z.string().trim().max(150).optional(),
  storageLocation: z.string().trim().max(500).optional(),
  format: z.string().trim().max(50).optional(),
  sizeBytes: z.number().min(0).optional(),
  status: z.enum(ASSET_STATUSES).optional(),
  tags: z.array(z.string().trim().min(1).max(50)).max(20).optional(),
};

export const createAssetSchema = z.object(assetFields).strict();

export const updateAssetSchema = z
  .object(assetFields)
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required for an update",
  });

export const listAssetsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(100).optional(),
  assetType: z.enum(ASSET_TYPES).optional(),
  status: z.enum(ASSET_STATUSES).optional(),
  sortBy: z
    .enum(["name", "createdAt", "updatedAt", "sizeBytes"])
    .default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export type CreateAssetInput = z.infer<typeof createAssetSchema>;
export type UpdateAssetInput = z.infer<typeof updateAssetSchema>;
export type ListAssetsQuery = z.infer<typeof listAssetsSchema>;
