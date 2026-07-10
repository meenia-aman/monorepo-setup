import { randomUUID } from "node:crypto";
import { ApiResponse } from "@learnhub/shared-utils";
import { CourseRepository } from "./course.repository.js";
import { toCourseResponse, toCourseVideoResponse } from "./course.dto.js";
import type {
  AddCourseVideoInput,
  CreateCourseInput,
  UpdateCourseVideoStatusInput,
} from "./course.schema.js";

const slugify = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 140);

export class CourseService {
  constructor(private readonly courseRepository: CourseRepository) {}

  async createCourse(instructorId: string, data: CreateCourseInput) {
    this.assertUniqueVideoPositions(data.videos.map((video) => video.position));

    const slug = await this.createUniqueSlug(data.title);
    const course = await this.courseRepository.create({
      ...data,
      instructorId,
      slug,
    });

    return toCourseResponse(course);
  }

  async listInstructorCourses(instructorId: string) {
    const courses = await this.courseRepository.listByInstructor(instructorId);

    return {
      courses: courses.map(toCourseResponse),
    };
  }

  async getInstructorCourse(instructorId: string, courseId: string) {
    const course = await this.getOwnedCourse(instructorId, courseId);

    return toCourseResponse(course);
  }

  async addVideo(
    instructorId: string,
    courseId: string,
    data: AddCourseVideoInput,
  ) {
    const course = await this.getOwnedCourse(instructorId, courseId);

    if (course.videos.some((video) => video.position === data.position)) {
      ApiResponse.error({
        statusCode: 409,
        message: "A course video already exists at this position",
      });
    }

    const video = await this.courseRepository.addVideo(courseId, data);

    return toCourseVideoResponse(video);
  }

  async updateVideoStatus({
    instructorId,
    courseId,
    videoId,
    data,
  }: {
    instructorId: string;
    courseId: string;
    videoId: string;
    data: UpdateCourseVideoStatusInput;
  }) {
    const course = await this.getOwnedCourse(instructorId, courseId);

    if (!course.videos.some((video) => video.id === videoId)) {
      ApiResponse.error({
        statusCode: 404,
        message: "Course video not found",
      });
    }

    const video = await this.courseRepository.updateVideoStatus({
      videoId,
      data,
    });

    return toCourseVideoResponse(video);
  }

  private async getOwnedCourse(instructorId: string, courseId: string) {
    const course = await this.courseRepository.findById(courseId);

    if (!course || course.instructorId !== instructorId) {
      ApiResponse.error({
        statusCode: 404,
        message: "Course not found",
      });
    }

    return course;
  }

  private async createUniqueSlug(title: string) {
    const baseSlug = slugify(title);
    let slug = baseSlug || randomUUID();
    let suffix = 1;

    while (await this.courseRepository.findBySlug(slug)) {
      suffix += 1;
      slug = `${baseSlug}-${suffix}`;
    }

    return slug;
  }

  private assertUniqueVideoPositions(positions: number[]) {
    const uniquePositions = new Set(positions);

    if (uniquePositions.size !== positions.length) {
      ApiResponse.error({
        statusCode: 400,
        message: "Video positions must be unique within a course",
      });
    }
  }
}
