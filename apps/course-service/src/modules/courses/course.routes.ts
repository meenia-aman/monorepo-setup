import { Router } from "express";
import { validate } from "@learnhub/shared-middleware";
import {
  authenticate,
  requireInstructor,
} from "../../middleware/auth.middleware.js";
import { CourseController } from "./course.controller.js";
import {
  AddCourseVideoSchema,
  CourseParamsSchema,
  CourseVideoParamsSchema,
  CreateCourseSchema,
  UpdateCourseVideoStatusSchema,
} from "./course.schema.js";

const router: Router = Router();
const courseController = new CourseController();

router.use(authenticate, requireInstructor);

router
  .route("/")
  .post(validate(CreateCourseSchema), courseController.createCourse)
  .get(courseController.listCourses);

router
  .route("/:courseId")
  .get(validate(CourseParamsSchema, "params"), courseController.getCourse);

router
  .route("/:courseId/videos")
  .post(
    validate(CourseParamsSchema, "params"),
    validate(AddCourseVideoSchema),
    courseController.addVideo,
  );

router
  .route("/:courseId/videos/:videoId/status")
  .patch(
    validate(CourseVideoParamsSchema, "params"),
    validate(UpdateCourseVideoStatusSchema),
    courseController.updateVideoStatus,
  );

export default router;
