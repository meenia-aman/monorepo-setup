import type { Course, CourseVideo } from "../../generated/prisma/client.js";

type CourseWithVideos = Course & {
  videos: CourseVideo[];
};

export const toCourseVideoResponse = (video: CourseVideo) => ({
  id: video.id,
  courseId: video.courseId,
  title: video.title,
  description: video.description,
  position: video.position,
  durationSeconds: video.durationSeconds,
  status: video.status,
  uploadSessionId: video.uploadSessionId,
  cloudflareVideoUid: video.cloudflareVideoUid,
  playbackUrl: video.playbackUrl,
  createdAt: video.createdAt,
  updatedAt: video.updatedAt,
});

export const toCourseResponse = (course: CourseWithVideos) => ({
  id: course.id,
  instructorId: course.instructorId,
  title: course.title,
  slug: course.slug,
  description: course.description,
  level: course.level,
  status: course.status,
  priceCents: course.priceCents,
  currency: course.currency,
  thumbnailUrl: course.thumbnailUrl,
  videos: course.videos
    .slice()
    .sort((left, right) => left.position - right.position)
    .map(toCourseVideoResponse),
  createdAt: course.createdAt,
  updatedAt: course.updatedAt,
});
