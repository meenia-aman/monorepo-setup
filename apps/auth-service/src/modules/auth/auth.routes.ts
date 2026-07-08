import { Router } from "express";
import { AuthController } from "./auth.controller.js";
import { validate } from "../../middleware/validate.middleware.js";
import { LoginSchema, RegisterSchema } from "./auth.schema.js";

const router: Router = Router();

const authController = new AuthController();

router
  .route("/register")
  .post(validate(RegisterSchema), authController.register);

router.route("/login").post(validate(LoginSchema), authController.login);

export default router;
