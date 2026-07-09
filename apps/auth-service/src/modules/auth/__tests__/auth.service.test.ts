import { describe, it, expect, vi, beforeEach, type Mocked } from "vitest";
import { AuthService } from "../auth.service.js";
import { IUserRepository } from "../repositories/user.interface.js";
import { SessionService } from "../session.service.js";
import { TokenService } from "../token.service.js";
import { Role, User, Session } from "../../../generated/prisma/client.js";

describe("AuthService", () => {
  let authService: AuthService;
  let mockUserRepository: Mocked<IUserRepository>;
  let mockSessionService: Mocked<SessionService>;
  let mockTokenService: Mocked<TokenService>;

  const mockUser: User = {
    id: "user-123",
    name: "John Doe",
    email: "john@example.com",
    passwordHash: "$argon2id$v=19$m=65536,t=3,p=4$somehash",
    role: Role.USER,
    isEmailVerified: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockSession: Session = {
    id: "session-123",
    userId: "user-123",
    refreshTokenHash: "hashed-token",
    deviceName: "Desktop",
    userAgent: "Mozilla/5.0",
    ipAddress: "127.0.0.1",
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
    isRevoked: false,
    revokedReason: null,
    lastActiveAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    mockUserRepository = {
      findById: vi.fn(),
      findByEmail: vi.fn(),
      create: vi.fn(),
    } as unknown as Mocked<IUserRepository>;

    mockSessionService = {
      create: vi.fn(),
      rotateSessionToken: vi.fn(),
      getByRefreshToken: vi.fn(),
      getAllSessionByUserId: vi.fn(),
      revokeByRefreshToken: vi.fn(),
      revokeUserSession: vi.fn(),
    } as unknown as Mocked<SessionService>;

    mockTokenService = {
      createAccessToken: vi.fn().mockReturnValue({ token: "access-token", expiresIn: 900 }),
      createRefreshToken: vi.fn().mockReturnValue("refresh-token"),
      hashRefreshToken: vi.fn().mockReturnValue("hashed-token"),
      getRefreshTokenExpiresAt: vi.fn().mockReturnValue(new Date()),
    } as unknown as Mocked<TokenService>;

    authService = new AuthService(
      mockUserRepository,
      mockSessionService,
      mockTokenService,
    );
  });

  describe("register", () => {
    it("should successfully register a new user", async () => {
      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockUserRepository.create.mockResolvedValue(mockUser);
      mockUserRepository.findById.mockResolvedValue(mockUser);
      mockSessionService.create.mockResolvedValue(mockSession);

      const result = await authService.register(
        {
          name: "John Doe",
          email: "john@example.com",
          password: "Password123!",
        },
        {
          userAgent: "Mozilla/5.0",
          ipAddress: "127.0.0.1",
          deviceName: "Desktop",
        },
      );

      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith("john@example.com");
      expect(mockUserRepository.create).toHaveBeenCalled();
      expect(mockSessionService.create).toHaveBeenCalled();
      expect(result).toHaveProperty("user");
      expect(result).toHaveProperty("tokens");
      expect(result.tokens.accessToken).toBe("access-token");
      expect(result.refreshToken).toBe("refresh-token");
    });

    it("should throw a conflict error if the user already exists", async () => {
      mockUserRepository.findByEmail.mockResolvedValue(mockUser);

      await expect(
        authService.register(
          {
            name: "John Doe",
            email: "john@example.com",
            password: "Password123!",
          },
          {},
        ),
      ).rejects.toThrow();
    });
  });

  describe("login", () => {
    it("should fail login with invalid credentials if user not found", async () => {
      mockUserRepository.findByEmail.mockResolvedValue(null);

      await expect(
        authService.login(
          {
            email: "nonexistent@example.com",
            password: "Password123!",
          },
          {},
        ),
      ).rejects.toThrow();
    });
  });
});
