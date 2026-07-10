import { Router } from "express";
import courseRouter from "../modules/courses/course.routes.js";

const router: Router = Router();

router.use("/v1/courses", courseRouter);

export default router;
