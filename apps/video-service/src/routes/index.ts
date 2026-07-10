import { Router } from "express";
import uploadRouter from "../modules/uploads/upload.routes.js";

const router: Router = Router();

router.use("/v1/videos/uploads", uploadRouter);

export default router;
