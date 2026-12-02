
import mongoose from "mongoose";
import Asset from "./asset.model.js";
import type {
  CreateAssetInput,
  ListAssetsQuery,
  UpdateAssetInput,
} from "./asset.validation.js";
import { ApiError } from "../../middleware/error.middleware.js";

export async function createAsset(data: CreateAssetInput) {
  return Asset.create(data);
}

export async function listAssets(query: ListAssetsQuery) {
  const {
    page,
    pageSize,
    search,
    assetType,
    status,
    sortBy,
    sortOrder,
  } = query;

  const filter: Record<string, unknown> = {};

  if (assetType) filter.assetType = assetType;
  if (status) filter.status = status;

  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.$or = [
      { name: { $regex: escapedSearch, $options: "i" } },
      { description: { $regex: escapedSearch, $options: "i" } },
      { sourceSystem: { $regex: escapedSearch, $options: "i" } },
    ];
  }

  const skip = (page - 1) * pageSize;
  const sort = { [sortBy]: sortOrder === "asc" ? 1 : -1 } as Record<
    string,
    1 | -1
  >;

  const [items, total] = await Promise.all([
    Asset.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(pageSize)
      .lean(),
    Asset.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
      hasNextPage: page * pageSize < total,
      hasPreviousPage: page > 1,
    },
  };
}

export async function getAssetById(id: string) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid asset ID");
  }

  const asset = await Asset.findById(id).lean();

  if (!asset) {
    throw new ApiError(404, "Asset not found");
  }

  return asset;
}

export async function updateAsset(
  id: string,
  data: UpdateAssetInput
) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid asset ID");
  }

  const asset = await Asset.findByIdAndUpdate(
    id,
    { $set: data },
    {
      new: true,
      runValidators: true,
    }
  ).lean();

  if (!asset) {
    throw new ApiError(404, "Asset not found");
  }

  return asset;
}

export async function deleteAsset(id: string) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid asset ID");
  }

  const asset = await Asset.findByIdAndDelete(id);

  if (!asset) {
    throw new ApiError(404, "Asset not found");
  }

  return { id: asset._id.toString() };
}
