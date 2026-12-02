
import { Router, type RequestHandler } from "express";
import {
  createAssetSchema,
  listAssetsSchema,
  updateAssetSchema,
} from "./asset.validation.js";
import {
  createAssetController,
  deleteAssetController,
  getAssetController,
  listAssetsController,
  updateAssetController,
} from "./asset.controller.js";

const router = Router();

const validate =
  (schema: { parse: (data: unknown) => unknown }): RequestHandler =>
  (req, _res, next) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      next(error);
    }
  };

  const validateQuery: RequestHandler = (req, res, next) => {
    try {
      res.locals.validatedQuery = listAssetsSchema.parse(req.query);
      next();
    } catch (error) {
      next(error);
    }
  };

router.post("/", validate(createAssetSchema), createAssetController);
router.get("/", validateQuery, listAssetsController);
router.get("/:id", getAssetController);
router.patch("/:id", validate(updateAssetSchema), updateAssetController);
router.delete("/:id", deleteAssetController);

export default router;
