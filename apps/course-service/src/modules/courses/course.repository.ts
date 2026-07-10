import type {
  Course,
  CourseVideo,
  CourseVideoStatus,
} from "../../generated/prisma/client.js";
import { prisma } from "../../lib/prisma.js";
import type {
  AddCourseVideoInput,
  CreateCourseInput,
  UpdateCourseVideoStatusInput,
} from "./course.schema.js";

type CourseWithVideos = Course & {
  videos: CourseVideo[];
};

export class CourseRepository {
  create(data: CreateCourseInput & { instructorId: string; slug: string }) {
    return prisma.course.create({
      data: {
        instructorId: data.instructorId,
        title: data.title,
        slug: data.slug,
        description: data.description,
        level: data.level,
        priceCents: data.priceCents,
        currency: data.currency,
        thumbnailUrl: data.thumbnailUrl,
        videos: {
          create: data.videos.map((video) => ({
            title: video.title,
            description: video.description,
            position: video.position,
            durationSeconds: video.durationSeconds,
          })),
        },
      },
      include: {
        videos: true,
      },
    });
  }

  findBySlug(slug: string): Promise<Course | null> {
    return prisma.course.findUnique({
      where: {
        slug,
      },
    });
  }

  findById(courseId: string): Promise<CourseWithVideos | null> {
    return prisma.course.findUnique({
      where: {
        id: courseId,
      },
      include: {
        videos: true,
      },
    });
  }

  listByInstructor(instructorId: string): Promise<CourseWithVideos[]> {
    return prisma.course.findMany({
      where: {
        instructorId,
      },
      include: {
        videos: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  addVideo(courseId: string, data: AddCourseVideoInput): Promise<CourseVideo> {
    return prisma.courseVideo.create({
      data: {
        courseId,
        title: data.title,
        description: data.description,
        position: data.position,
        durationSeconds: data.durationSeconds,
      },
    });
  }

  updateVideoStatus({
    videoId,
    data,
  }: {
    videoId: string;
    data: UpdateCourseVideoStatusInput;
  }): Promise<CourseVideo> {
    return prisma.courseVideo.update({
      where: {
        id: videoId,
      },
      data: {
        status: data.status as CourseVideoStatus,
        uploadSessionId: data.uploadSessionId,
        cloudflareVideoUid: data.cloudflareVideoUid,
        playbackUrl: data.playbackUrl,
        durationSeconds: data.durationSeconds,
      },
    });
  }
}
