import { Router } from "express";
import { AuthController } from "./auth.controller.js";
import { validate } from "../../middleware/validate.middleware.js";
import { authenticate } from "../../middleware/auth.middleware.js";
import {
  LoginSchema,
  RegisterSchema,
  SessionParamsSchema,
} from "./auth.schema.js";

const router: Router = Router();

const authController = new AuthController();

router
  .route("/register")
  .post(validate(RegisterSchema), authController.register);

router.route("/login").post(validate(LoginSchema), authController.login);

router.route("/refresh-token").post(authController.refreshToken);

router.route("/logout").post(authController.logout);

router.route("/me").get(authenticate, authController.me);

router.route("/sessions").get(authenticate, authController.sessions);

router
  .route("/sessions/:sessionId")
  .delete(
    authenticate,
    validate(SessionParamsSchema, "params"),
    authController.revokeSession,
  );

export default router;
