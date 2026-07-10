CREATE TYPE "UploadProtocol" AS ENUM ('TUS', 'DIRECT');

CREATE TYPE "UploadSessionStatus" AS ENUM ('PENDING', 'UPLOADING', 'FINALIZING', 'COMPLETED', 'FAILED', 'CANCELLED');

CREATE TYPE "UploadChunkStatus" AS ENUM ('PENDING', 'UPLOADED', 'FAILED');

CREATE TABLE "UploadSession" (
    "id" TEXT NOT NULL,
    "instructorId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "courseVideoId" TEXT NOT NULL,
    "protocol" "UploadProtocol" NOT NULL DEFAULT 'TUS',
    "status" "UploadSessionStatus" NOT NULL DEFAULT 'PENDING',
    "fileName" VARCHAR(255) NOT NULL,
    "fileSizeBytes" BIGINT NOT NULL,
    "chunkSizeBytes" INTEGER NOT NULL,
    "totalChunks" INTEGER NOT NULL,
    "uploadedChunksCount" INTEGER NOT NULL DEFAULT 0,
    "uploadUrl" TEXT NOT NULL,
    "cloudflareVideoUid" VARCHAR(255),
    "maxDurationSeconds" INTEGER NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "finalizedAt" TIMESTAMP(3),
    "failureReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UploadSession_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "UploadChunk" (
    "id" TEXT NOT NULL,
    "uploadSessionId" TEXT NOT NULL,
    "chunkIndex" INTEGER NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "status" "UploadChunkStatus" NOT NULL DEFAULT 'PENDING',
    "checksum" VARCHAR(255),
    "uploadedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UploadChunk_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "UploadSession_instructorId_idx" ON "UploadSession"("instructorId");
CREATE INDEX "UploadSession_courseId_courseVideoId_idx" ON "UploadSession"("courseId", "courseVideoId");
CREATE INDEX "UploadSession_status_idx" ON "UploadSession"("status");
CREATE INDEX "UploadSession_cloudflareVideoUid_idx" ON "UploadSession"("cloudflareVideoUid");
CREATE INDEX "UploadChunk_uploadSessionId_idx" ON "UploadChunk"("uploadSessionId");
CREATE UNIQUE INDEX "UploadChunk_uploadSessionId_chunkIndex_key" ON "UploadChunk"("uploadSessionId", "chunkIndex");

ALTER TABLE "UploadChunk" ADD CONSTRAINT "UploadChunk_uploadSessionId_fkey" FOREIGN KEY ("uploadSessionId") REFERENCES "UploadSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;
