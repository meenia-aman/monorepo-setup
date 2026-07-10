import type {
  UploadChunk,
  UploadProtocol,
  UploadSession,
  UploadSessionStatus,
} from "../../generated/prisma/client.js";
import { prisma } from "../../lib/prisma.js";

type UploadSessionWithChunks = UploadSession & {
  chunks: UploadChunk[];
};

type CreateUploadSessionData = {
  instructorId: string;
  courseId: string;
  courseVideoId: string;
  protocol: UploadProtocol;
  fileName: string;
  fileSizeBytes: bigint;
  chunkSizeBytes: number;
  totalChunks: number;
  uploadUrl: string;
  cloudflareVideoUid?: string;
  maxDurationSeconds: number;
  expiresAt: Date;
};

export class UploadRepository {
  createSession(data: CreateUploadSessionData): Promise<UploadSessionWithChunks> {
    return prisma.uploadSession.create({
      data: {
        instructorId: data.instructorId,
        courseId: data.courseId,
        courseVideoId: data.courseVideoId,
        protocol: data.protocol,
        fileName: data.fileName,
        fileSizeBytes: data.fileSizeBytes,
        chunkSizeBytes: data.chunkSizeBytes,
        totalChunks: data.totalChunks,
        uploadUrl: data.uploadUrl,
        cloudflareVideoUid: data.cloudflareVideoUid,
        maxDurationSeconds: data.maxDurationSeconds,
        expiresAt: data.expiresAt,
        chunks: {
          create: Array.from({ length: data.totalChunks }, (_value, index) => ({
            chunkIndex: index,
            sizeBytes: this.expectedChunkSize({
              chunkIndex: index,
              totalChunks: data.totalChunks,
              fileSizeBytes: Number(data.fileSizeBytes),
              chunkSizeBytes: data.chunkSizeBytes,
            }),
          })),
        },
      },
      include: {
        chunks: true,
      },
    });
  }

  findById(sessionId: string): Promise<UploadSessionWithChunks | null> {
    return prisma.uploadSession.findUnique({
      where: {
        id: sessionId,
      },
      include: {
        chunks: true,
      },
    });
  }

  async markChunkUploaded({
    sessionId,
    chunkIndex,
    sizeBytes,
    checksum,
  }: {
    sessionId: string;
    chunkIndex: number;
    sizeBytes: number;
    checksum?: string;
  }): Promise<UploadSessionWithChunks> {
    return prisma.$transaction(async (tx) => {
      const existingChunk = await tx.uploadChunk.findUnique({
        where: {
          uploadSessionId_chunkIndex: {
            uploadSessionId: sessionId,
            chunkIndex,
          },
        },
      });

      await tx.uploadChunk.update({
        where: {
          uploadSessionId_chunkIndex: {
            uploadSessionId: sessionId,
            chunkIndex,
          },
        },
        data: {
          status: "UPLOADED",
          sizeBytes,
          checksum,
          uploadedAt: new Date(),
        },
      });

      if (existingChunk?.status !== "UPLOADED") {
        await tx.uploadSession.update({
          where: {
            id: sessionId,
          },
          data: {
            status: "UPLOADING",
            uploadedChunksCount: {
              increment: 1,
            },
          },
        });
      }

      const updatedSession = await tx.uploadSession.findUniqueOrThrow({
        where: {
          id: sessionId,
        },
        include: {
          chunks: true,
        },
      });

      return updatedSession;
    });
  }

  updateSessionStatus({
    sessionId,
    status,
    finalizedAt,
    failureReason,
  }: {
    sessionId: string;
    status: UploadSessionStatus;
    finalizedAt?: Date;
    failureReason?: string;
  }): Promise<UploadSessionWithChunks> {
    return prisma.uploadSession.update({
      where: {
        id: sessionId,
      },
      data: {
        status,
        finalizedAt,
        failureReason,
      },
      include: {
        chunks: true,
      },
    });
  }

  private expectedChunkSize({
    chunkIndex,
    totalChunks,
    fileSizeBytes,
    chunkSizeBytes,
  }: {
    chunkIndex: number;
    totalChunks: number;
    fileSizeBytes: number;
    chunkSizeBytes: number;
  }) {
    if (chunkIndex < totalChunks - 1) {
      return chunkSizeBytes;
    }

    const remainder = fileSizeBytes % chunkSizeBytes;

    return remainder === 0 ? chunkSizeBytes : remainder;
  }
}
