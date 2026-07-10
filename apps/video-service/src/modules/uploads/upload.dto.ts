import type {
  UploadChunk,
  UploadSession,
} from "../../generated/prisma/client.js";

type UploadSessionWithChunks = UploadSession & {
  chunks: UploadChunk[];
};

export const toUploadChunkResponse = (chunk: UploadChunk) => ({
  id: chunk.id,
  uploadSessionId: chunk.uploadSessionId,
  chunkIndex: chunk.chunkIndex,
  sizeBytes: chunk.sizeBytes,
  status: chunk.status,
  checksum: chunk.checksum,
  uploadedAt: chunk.uploadedAt,
  createdAt: chunk.createdAt,
  updatedAt: chunk.updatedAt,
});

export const toUploadSessionResponse = (session: UploadSessionWithChunks) => ({
  id: session.id,
  instructorId: session.instructorId,
  courseId: session.courseId,
  courseVideoId: session.courseVideoId,
  protocol: session.protocol,
  status: session.status,
  fileName: session.fileName,
  fileSizeBytes: session.fileSizeBytes.toString(),
  chunkSizeBytes: session.chunkSizeBytes,
  totalChunks: session.totalChunks,
  uploadedChunksCount: session.uploadedChunksCount,
  uploadUrl: session.uploadUrl,
  cloudflareVideoUid: session.cloudflareVideoUid,
  maxDurationSeconds: session.maxDurationSeconds,
  expiresAt: session.expiresAt,
  finalizedAt: session.finalizedAt,
  failureReason: session.failureReason,
  chunks: session.chunks
    .slice()
    .sort((left, right) => left.chunkIndex - right.chunkIndex)
    .map(toUploadChunkResponse),
  createdAt: session.createdAt,
  updatedAt: session.updatedAt,
});
