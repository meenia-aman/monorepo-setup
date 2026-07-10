import { randomUUID } from "node:crypto";
import { ApiError } from "@learnhub/shared-utils";
import { envConfig } from "../../../config/env.config.js";

type CreateUploadInput = {
  protocol: "TUS" | "DIRECT";
  fileName: string;
  fileSizeBytes: number;
  maxDurationSeconds: number;
  expiresAt: Date;
};

type CreateUploadResult = {
  uploadUrl: string;
  cloudflareVideoUid?: string;
};

type CloudflareDirectUploadResponse = {
  success: boolean;
  result?: {
    uid?: string;
    uploadURL?: string;
  };
  errors?: Array<{ message?: string }>;
};

export class CloudflareStreamProvider {
  async createDirectCreatorUpload(
    input: CreateUploadInput,
  ): Promise<CreateUploadResult> {
    if (!envConfig.USE_CLOUDFLARE_STREAM) {
      const mockUid = randomUUID();

      return {
        cloudflareVideoUid: mockUid,
        uploadUrl: `https://mock.cloudflare-stream.local/${input.protocol.toLowerCase()}/${mockUid}`,
      };
    }

    if (input.protocol === "DIRECT") {
      return this.createBasicDirectUpload(input);
    }

    return this.createTusUpload(input);
  }

  async getVideoDetails(uid: string) {
    if (!envConfig.USE_CLOUDFLARE_STREAM) {
      return {
        uid,
        readyToStream: true,
        playbackUrl: `https://customer.example.cloudflarestream.com/${uid}/manifest/video.m3u8`,
      };
    }

    const response = await fetch(
      `${this.baseUrl()}/stream/${encodeURIComponent(uid)}`,
      {
        method: "GET",
        headers: this.authHeaders(),
      },
    );

    if (!response.ok) {
      throw new ApiError({
        statusCode: 502,
        message: "Failed to fetch Cloudflare video details",
      });
    }

    return response.json() as Promise<unknown>;
  }

  private async createBasicDirectUpload(
    input: CreateUploadInput,
  ): Promise<CreateUploadResult> {
    const response = await fetch(`${this.baseUrl()}/stream/direct_upload`, {
      method: "POST",
      headers: {
        ...this.authHeaders(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        maxDurationSeconds: input.maxDurationSeconds,
        expiry: input.expiresAt.toISOString(),
      }),
    });

    const payload = (await response.json()) as CloudflareDirectUploadResponse;

    if (!response.ok || !payload.success || !payload.result?.uploadURL) {
      throw new ApiError({
        statusCode: 502,
        message: this.cloudflareErrorMessage(
          payload,
          "Failed to create Cloudflare direct upload URL",
        ),
      });
    }

    return {
      uploadUrl: payload.result.uploadURL,
      cloudflareVideoUid: payload.result.uid,
    };
  }

  private async createTusUpload(
    input: CreateUploadInput,
  ): Promise<CreateUploadResult> {
    const response = await fetch(`${this.baseUrl()}/stream?direct_user=true`, {
      method: "POST",
      headers: {
        ...this.authHeaders(),
        "Tus-Resumable": "1.0.0",
        "Upload-Length": String(input.fileSizeBytes),
        "Upload-Metadata": this.createUploadMetadata(input),
      },
    });
    const uploadUrl = response.headers.get("Location");

    if (!response.ok || !uploadUrl) {
      throw new ApiError({
        statusCode: 502,
        message: "Failed to create Cloudflare tus upload URL",
      });
    }

    return {
      uploadUrl,
      cloudflareVideoUid: this.extractVideoUid(uploadUrl),
    };
  }

  private baseUrl() {
    return `https://api.cloudflare.com/client/v4/accounts/${envConfig.CLOUDFLARE_ACCOUNT_ID}`;
  }

  private authHeaders() {
    return {
      Authorization: `Bearer ${envConfig.CLOUDFLARE_API_TOKEN}`,
    };
  }

  private createUploadMetadata(input: CreateUploadInput) {
    const metadata = [
      ["name", input.fileName],
      ["maxDurationSeconds", String(input.maxDurationSeconds)],
      ["expiry", input.expiresAt.toISOString()],
    ];

    return metadata
      .map(([key, value]) => `${key} ${Buffer.from(value).toString("base64")}`)
      .join(",");
  }

  private extractVideoUid(uploadUrl: string) {
    try {
      const url = new URL(uploadUrl);
      const uid = url.pathname.split("/").filter(Boolean).at(-1);

      return uid || undefined;
    } catch {
      return undefined;
    }
  }

  private cloudflareErrorMessage(
    payload: CloudflareDirectUploadResponse,
    fallback: string,
  ) {
    return payload.errors?.[0]?.message || fallback;
  }
}
