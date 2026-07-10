import { Router } from "express";
import { validate } from "@learnhub/shared-middleware";
import {
  authenticate,
  requireInstructor,
} from "../../middleware/auth.middleware.js";
import { UploadController } from "./upload.controller.js";
import {
  CompleteChunkParamsSchema,
  CompleteChunkSchema,
  CreateUploadSessionSchema,
  UploadSessionParamsSchema,
} from "./upload.schema.js";

const router: Router = Router();
const uploadController = new UploadController();

router.use(authenticate, requireInstructor);

router
  .route("/sessions")
  .post(validate(CreateUploadSessionSchema), uploadController.createSession);

router
  .route("/sessions/:sessionId")
  .get(validate(UploadSessionParamsSchema, "params"), uploadController.getSession);

router
  .route("/sessions/:sessionId/chunks/:chunkIndex/complete")
  .post(
    validate(CompleteChunkParamsSchema, "params"),
    validate(CompleteChunkSchema),
    uploadController.completeChunk,
  );

router
  .route("/sessions/:sessionId/finalize")
  .post(
    validate(UploadSessionParamsSchema, "params"),
    uploadController.finalizeSession,
  );

export default router;
