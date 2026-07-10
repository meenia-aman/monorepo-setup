import { ApiResponse } from "@learnhub/shared-utils";
import type { UploadProtocol } from "../../generated/prisma/client.js";
import { envConfig } from "../../config/env.config.js";
import { toUploadSessionResponse } from "./upload.dto.js";
import { UploadRepository } from "./upload.repository.js";
import { CloudflareStreamProvider } from "./providers/cloudflare-stream.provider.js";
import type {
  CompleteChunkInput,
  CreateUploadSessionInput,
} from "./upload.schema.js";

export class UploadService {
  constructor(
    private readonly uploadRepository: UploadRepository,
    private readonly streamProvider: CloudflareStreamProvider,
  ) {}

  async createSession(instructorId: string, data: CreateUploadSessionInput) {
    const totalChunks = Math.ceil(data.fileSizeBytes / data.chunkSizeBytes);
    const expiresAt = new Date(
      Date.now() + envConfig.CLOUDFLARE_UPLOAD_URL_TTL_SECONDS * 1000,
    );
    const upload = await this.streamProvider.createDirectCreatorUpload({
      protocol: data.protocol,
      fileName: data.fileName,
      fileSizeBytes: data.fileSizeBytes,
      maxDurationSeconds: data.maxDurationSeconds,
      expiresAt,
    });
    const session = await this.uploadRepository.createSession({
      instructorId,
      courseId: data.courseId,
      courseVideoId: data.courseVideoId,
      protocol: data.protocol as UploadProtocol,
      fileName: data.fileName,
      fileSizeBytes: BigInt(data.fileSizeBytes),
      chunkSizeBytes: data.chunkSizeBytes,
      totalChunks,
      uploadUrl: upload.uploadUrl,
      cloudflareVideoUid: upload.cloudflareVideoUid,
      maxDurationSeconds: data.maxDurationSeconds,
      expiresAt,
    });

    return toUploadSessionResponse(session);
  }

  async getSession(instructorId: string, sessionId: string) {
    const session = await this.getOwnedSession(instructorId, sessionId);

    return toUploadSessionResponse(session);
  }

  async completeChunk({
    instructorId,
    sessionId,
    chunkIndex,
    data,
  }: {
    instructorId: string;
    sessionId: string;
    chunkIndex: number;
    data: CompleteChunkInput;
  }) {
    const session = await this.getOwnedSession(instructorId, sessionId);

    if (session.status === "COMPLETED" || session.status === "CANCELLED") {
      ApiResponse.error({
        statusCode: 409,
        message: "Upload session can no longer accept chunk updates",
      });
    }

    const chunk = session.chunks.find((item) => item.chunkIndex === chunkIndex);

    if (!chunk) {
      ApiResponse.error({
        statusCode: 404,
        message: "Upload chunk not found",
      });
    }

    const updatedSession = await this.uploadRepository.markChunkUploaded({
      sessionId,
      chunkIndex,
      sizeBytes: data.sizeBytes,
      checksum: data.checksum,
    });

    return toUploadSessionResponse(updatedSession);
  }

  async finalizeSession(instructorId: string, sessionId: string) {
    const session = await this.getOwnedSession(instructorId, sessionId);

    if (session.uploadedChunksCount !== session.totalChunks) {
      ApiResponse.error({
        statusCode: 409,
        message: "All chunks must be uploaded before finalizing the upload",
      });
    }

    await this.uploadRepository.updateSessionStatus({
      sessionId,
      status: "FINALIZING",
    });

    if (session.cloudflareVideoUid) {
      await this.streamProvider.getVideoDetails(session.cloudflareVideoUid);
    }

    const finalizedSession = await this.uploadRepository.updateSessionStatus({
      sessionId,
      status: "COMPLETED",
      finalizedAt: new Date(),
    });

    return toUploadSessionResponse(finalizedSession);
  }

  private async getOwnedSession(instructorId: string, sessionId: string) {
    const session = await this.uploadRepository.findById(sessionId);

    if (!session || session.instructorId !== instructorId) {
      ApiResponse.error({
        statusCode: 404,
        message: "Upload session not found",
      });
    }

    return session;
  }
}
