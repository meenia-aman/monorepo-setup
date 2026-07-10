import { CloudflareStreamProvider } from "./providers/cloudflare-stream.provider.js";
import { UploadRepository } from "./upload.repository.js";
import { UploadService } from "./upload.service.js";

export const uploadService = new UploadService(
  new UploadRepository(),
  new CloudflareStreamProvider(),
);
