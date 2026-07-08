import ApiResponse from "../../utils/api.response.js";
import { comparePassword, hashPassword } from "./auth.helper.js";
import {
  AccessTokenResponseDto,
  AuthResultDto,
  toSessionResponse,
  toUserResponse,
} from "./auth.dto.js";
import {
  LoginSchemaInputType,
  RegisterSchemaInputType,
} from "./auth.schema.js";
import { SessionService } from "./session.service.js";
import { TokenService } from "./token.service.js";
import { IUserRepository } from "./repositories/user.interface.js";

type RequestContext = {
  userAgent?: string;
  ipAddress?: string;
  deviceName?: string;
};

export class AuthService {
  constructor(
    private userRep: IUserRepository,
    private sessionService: SessionService,
    private tokenService: TokenService,
  ) {}

  async register(
    data: RegisterSchemaInputType,
    context: RequestContext,
  ): Promise<AuthResultDto> {
    const existingUser = await this.userRep.findByEmail(data.email);

    if (existingUser) {
      ApiResponse.error({
        statusCode: 409,
        message: "User with this email already exists",
      });
    }

    const hash = await hashPassword(data.password);

    const user = await this.userRep.create({
      name: data.name,
      email: data.email,
      passwordHash: hash,
    });

    return this.issueAuthResponse(user.id, context);
  }

  async login(
    data: LoginSchemaInputType,
    context: RequestContext,
  ): Promise<AuthResultDto> {
    const existingUser = await this.userRep.findByEmail(data.email);

    if (!existingUser) {
      ApiResponse.error({
        statusCode: 400,
        message: "Invalid credentials",
      });
    }

    const isPasswordValid = await comparePassword(
      existingUser.passwordHash,
      data.password,
    );

    if (!isPasswordValid) {
      ApiResponse.error({
        statusCode: 401,
        message: "Invalid credentials",
      });
    }

    return this.issueAuthResponse(existingUser.id, context);
  }

  async refreshToken(refreshTokenFromCookie: string): Promise<AuthResultDto> {
    const session = await this.sessionService.getByRefreshToken(
      refreshTokenFromCookie,
    );

    if (!session || session.isRevoked || session.expiresAt <= new Date()) {
      ApiResponse.error({
        statusCode: 401,
        message: "Invalid or expired refresh token",
      });
    }

    const user = await this.userRep.findById(session.userId);

    if (!user) {
      ApiResponse.error({
        statusCode: 401,
        message: "Invalid session",
      });
    }

    const refreshToken = this.tokenService.createRefreshToken();
    const rotatedSession = await this.sessionService.rotateSessionToken(
      session.id,
      refreshToken,
    );
    const accessToken = this.tokenService.createAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      sessionId: rotatedSession.id,
    });

    return {
      user: toUserResponse(user),
      session: toSessionResponse(rotatedSession),
      tokens: this.toAccessTokenResponse(
        accessToken.token,
        accessToken.expiresIn,
      ),
      refreshToken,
    };
  }

  async logout(refreshTokenFromCookie: string) {
    await this.sessionService.revokeByRefreshToken(
      refreshTokenFromCookie,
      "USER_LOGOUT",
    );

    return {
      loggedOut: true,
    };
  }

  async getCurrentUser(userId: string) {
    const user = await this.userRep.findById(userId);

    if (!user) {
      ApiResponse.error({
        statusCode: 404,
        message: "User not found",
      });
    }

    return toUserResponse(user);
  }

  async getUserSessions(userId: string) {
    const sessions = await this.sessionService.getAllSessionByUserId(userId);

    return {
      sessions: sessions.map(toSessionResponse),
    };
  }

  async revokeSession(userId: string, sessionId: string) {
    const session = await this.sessionService.revokeUserSession(
      userId,
      sessionId,
      "USER_REVOKED",
    );

    if (!session) {
      ApiResponse.error({
        statusCode: 404,
        message: "Session not found",
      });
    }

    return toSessionResponse(session);
  }

  private async issueAuthResponse(
    userId: string,
    context: RequestContext,
  ): Promise<AuthResultDto> {
    const user = await this.userRep.findById(userId);

    if (!user) {
      ApiResponse.error({
        statusCode: 404,
        message: "User not found",
      });
    }

    const refreshToken = this.tokenService.createRefreshToken();
    const session = await this.sessionService.create({
      userId: user.id,
      refreshToken,
      userAgent: context.userAgent,
      ipAddress: context.ipAddress,
      deviceName: context.deviceName,
    });
    const accessToken = this.tokenService.createAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      sessionId: session.id,
    });

    return {
      user: toUserResponse(user),
      session: toSessionResponse(session),
      tokens: this.toAccessTokenResponse(
        accessToken.token,
        accessToken.expiresIn,
      ),
      refreshToken,
    };
  }

  private toAccessTokenResponse(
    accessToken: string,
    expiresIn: number,
  ): AccessTokenResponseDto {
    return {
      accessToken,
      tokenType: "Bearer",
      expiresIn,
    };
  }
}
