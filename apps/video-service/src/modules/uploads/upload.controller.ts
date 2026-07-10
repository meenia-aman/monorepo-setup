import type { NextFunction, Request, Response } from "express";
import { ApiResponse, asyncHandler } from "@learnhub/shared-utils";
import { uploadService } from "./upload.container.js";

export class UploadController {
  createSession = asyncHandler(
    async (req: Request, res: Response, _next: NextFunction) => {
      const data = await uploadService.createSession(req.userId!, req.body);

      ApiResponse.success({
        res,
        statusCode: 201,
        message: "Upload session created successfully",
        data,
      });
    },
  );

  getSession = asyncHandler(
    async (req: Request, res: Response, _next: NextFunction) => {
      const data = await uploadService.getSession(
        req.userId!,
        req.params.sessionId!,
      );

      ApiResponse.success({
        res,
        statusCode: 200,
        message: "Upload session fetched successfully",
        data,
      });
    },
  );

  completeChunk = asyncHandler(
    async (req: Request, res: Response, _next: NextFunction) => {
      const data = await uploadService.completeChunk({
        instructorId: req.userId!,
        sessionId: req.params.sessionId!,
        chunkIndex: Number(req.params.chunkIndex),
        data: req.body,
      });

      ApiResponse.success({
        res,
        statusCode: 200,
        message: "Upload chunk marked successfully",
        data,
      });
    },
  );

  finalizeSession = asyncHandler(
    async (req: Request, res: Response, _next: NextFunction) => {
      const data = await uploadService.finalizeSession(
        req.userId!,
        req.params.sessionId!,
      );

      ApiResponse.success({
        res,
        statusCode: 200,
        message: "Upload session finalized successfully",
        data,
      });
    },
  );
}
