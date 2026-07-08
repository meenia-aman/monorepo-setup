import { SessionRepository } from "./repositories/session.repository.js";
import { UserRepository } from "./repositories/user.repository.js";
import { AuthService } from "./auth.service.js";
import { SessionService } from "./session.service.js";
import { TokenService } from "./token.service.js";

const userRepository = new UserRepository();
const sessionRepository = new SessionRepository();
const tokenService = new TokenService();
const sessionService = new SessionService(sessionRepository, tokenService);

export const authService = new AuthService(
  userRepository,
  sessionService,
  tokenService,
);

export { tokenService };
