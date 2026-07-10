import type { NextFunction, Request, Response } from "express";
import { ApiResponse, asyncHandler } from "@learnhub/shared-utils";
import { courseService } from "./course.container.js";

export class CourseController {
  createCourse = asyncHandler(
    async (req: Request, res: Response, _next: NextFunction) => {
      const data = await courseService.createCourse(req.userId!, req.body);

      ApiResponse.success({
        res,
        statusCode: 201,
        message: "Course created successfully",
        data,
      });
    },
  );

  listCourses = asyncHandler(
    async (req: Request, res: Response, _next: NextFunction) => {
      const data = await courseService.listInstructorCourses(req.userId!);

      ApiResponse.success({
        res,
        statusCode: 200,
        message: "Courses fetched successfully",
        data,
      });
    },
  );

  getCourse = asyncHandler(
    async (req: Request, res: Response, _next: NextFunction) => {
      const data = await courseService.getInstructorCourse(
        req.userId!,
        req.params.courseId!,
      );

      ApiResponse.success({
        res,
        statusCode: 200,
        message: "Course fetched successfully",
        data,
      });
    },
  );

  addVideo = asyncHandler(
    async (req: Request, res: Response, _next: NextFunction) => {
      const data = await courseService.addVideo(
        req.userId!,
        req.params.courseId!,
        req.body,
      );

      ApiResponse.success({
        res,
        statusCode: 201,
        message: "Course video added successfully",
        data,
      });
    },
  );

  updateVideoStatus = asyncHandler(
    async (req: Request, res: Response, _next: NextFunction) => {
      const data = await courseService.updateVideoStatus({
        instructorId: req.userId!,
        courseId: req.params.courseId!,
        videoId: req.params.videoId!,
        data: req.body,
      });

      ApiResponse.success({
        res,
        statusCode: 200,
        message: "Course video status updated successfully",
        data,
      });
    },
  );
}
