
import type { RequestHandler } from "express";
import type { CreateAssetInput, UpdateAssetInput } from "./asset.validation.js";
import {
  createAsset,
  deleteAsset,
  getAssetById,
  listAssets,
  updateAsset,
} from "./asset.service.js";

const asyncHandler = (handler: RequestHandler): RequestHandler =>
  (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };

export const createAssetController: RequestHandler = asyncHandler(
  async (req, res) => {
    const asset = await createAsset(req.body as CreateAssetInput);

    res.status(201).json({
      success: true,
      message: "Asset created successfully",
      data: asset,
    });
  }
);

export const listAssetsController: RequestHandler = asyncHandler(
  async (req, res) => {
    const result = await listAssets(res.locals.validatedQuery);
    res.status(200).json({
      success: true,
      data: result.items,
      pagination: result.pagination,
    });
  }
);

export const getAssetController: RequestHandler = asyncHandler(
  async (req, res) => {
    const asset = await getAssetById(req.params.id as string);

    res.status(200).json({
      success: true,
      data: asset,
    });
  }
);

export const updateAssetController: RequestHandler = asyncHandler(
  async (req, res) => {
    const asset = await updateAsset(
      req.params.id as string,
      req.body as UpdateAssetInput
    );

    res.status(200).json({
      success: true,
      message: "Asset updated successfully",
      data: asset,
    });
  }
);

export const deleteAssetController: RequestHandler = asyncHandler(
  async (req, res) => {
    const result = await deleteAsset(req.params.id as string);

    res.status(200).json({
      success: true,
      message: "Asset deleted successfully",
      data: result,
    });
  }
);
