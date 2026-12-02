
import { Schema, model, type InferSchemaType } from "mongoose";

export const ASSET_TYPES = [
  "DATABASE",
  "FILE",
  "OBJECT_STORAGE",
  "TABLE",
  "DATA_WAREHOUSE",
  "API_DATA_SOURCE",
  "STREAM",
] as const;

export const ASSET_STATUSES = [
  "ACTIVE",
  "INACTIVE",
  "ARCHIVED",
] as const;

const assetSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
    assetType: {
      type: String,
      enum: ASSET_TYPES,
      required: true,
    },
    sourceSystem: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "",
    },
    storageLocation: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    format: {
      type: String,
      trim: true,
      maxlength: 50,
      default: "",
    },
    sizeBytes: {
      type: Number,
      min: 0,
      default: 0,
    },
    status: {
      type: String,
      enum: ASSET_STATUSES,
      default: "ACTIVE",
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

assetSchema.index({ name: 1 });
assetSchema.index({ assetType: 1, status: 1 });
assetSchema.index({ createdAt: -1 });

export type AssetDocument = InferSchemaType<typeof assetSchema>;

const Asset = model("Asset", assetSchema);

export default Asset;
