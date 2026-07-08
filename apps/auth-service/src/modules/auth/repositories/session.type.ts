export type CreateSessionType = {
  userId: string;
  refreshTokenHash: string;
  deviceName?: string;
  userAgent?: string;
  ipAddress?: string;
  expiresAt: Date;
  lastActiveAt: Date;
};

export type UpdateSessionType = Partial<
  Pick<
    CreateSessionType,
    | "refreshTokenHash"
    | "expiresAt"
    | "lastActiveAt"
    | "deviceName"
    | "userAgent"
    | "ipAddress"
  >
> & {
  isRevoked?: boolean;
  revokedReason?: string | null;
};
