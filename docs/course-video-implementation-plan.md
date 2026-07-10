# Course and Video Upload Implementation Plan

## Goals

- Let instructors create and manage courses.
- Require each newly created course to include at least one video placeholder.
- Keep course metadata in a dedicated Course service.
- Move Cloudflare Stream upload orchestration into a dedicated Video service.
- Support resumable/chunked uploads by issuing backend-created Cloudflare upload URLs and tracking every uploaded chunk in the backend.
- Expose a backend finalization endpoint that verifies all chunks are complete before marking an upload session as complete.

## Service Boundaries

### Course service

- Owns courses and course video metadata.
- Uses instructor identity from the auth JWT.
- Stores only the Cloudflare video UID/playback metadata returned by the upload workflow.
- Does not proxy video bytes.

### Video service

- Owns upload sessions and chunk progress.
- Creates Cloudflare Stream direct creator upload URLs.
- Supports `tus` for large/resumable uploads and a direct upload mode for smaller files.
- Tracks chunk completion reported by the client.
- Finalizes application state after all chunks are confirmed.

## Upload Flow

1. Instructor creates a course with one or more video placeholders in Course service.
2. Instructor starts an upload session in Video service for a specific `courseId` and `courseVideoId`.
3. Video service asks Cloudflare Stream for a one-time direct upload URL.
4. Client uploads chunks directly to Cloudflare using the returned upload URL.
5. After each successful chunk upload, the client calls Video service to mark that chunk complete.
6. Client calls Video service finalize endpoint.
7. Video service verifies chunk count, optionally fetches Cloudflare video details, and marks the session complete.
8. A later integration step should notify Course service so the related `CourseVideo` can be marked `READY`.

## Initial API Surface

### Course service

- `POST /api/v1/courses`
- `GET /api/v1/courses`
- `GET /api/v1/courses/:courseId`
- `POST /api/v1/courses/:courseId/videos`
- `PATCH /api/v1/courses/:courseId/videos/:videoId/status`

### Video service

- `POST /api/v1/videos/uploads/sessions`
- `GET /api/v1/videos/uploads/sessions/:sessionId`
- `POST /api/v1/videos/uploads/sessions/:sessionId/chunks/:chunkIndex/complete`
- `POST /api/v1/videos/uploads/sessions/:sessionId/finalize`

## Cloudflare Notes

Cloudflare Stream direct creator uploads keep the account API token on the backend. For large or unreliable uploads, Cloudflare recommends the `tus` protocol; the backend creates a one-time upload URL by sending `Tus-Resumable`, `Upload-Length`, and `Upload-Metadata` headers, and Cloudflare returns the direct upload URL in the `Location` response header.

References:

- https://developers.cloudflare.com/stream/uploading-videos/direct-creator-uploads/
- https://developers.cloudflare.com/stream/uploading-videos/resumable-uploads/

## Follow-Up Work

- Add an internal service-to-service auth mechanism between Video service and Course service.
- Add Cloudflare Stream webhooks for processing status updates.
- Add Redis-backed idempotency for chunk completion and finalization.
- Add instructor ownership verification across services before upload session creation.
- Add integration tests with mocked Cloudflare responses.
