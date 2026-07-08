declare module "jsonwebtoken" {
  export type JwtPayload = {
    [key: string]: unknown;
    sub?: string;
    iat?: number;
    exp?: number;
  };

  export type SignOptions = {
    algorithm?: "HS256";
    expiresIn?: string | number;
    subject?: string;
  };

  export type VerifyOptions = {
    algorithms?: "HS256"[];
  };

  export function sign(
    payload: string | Buffer | object,
    secretOrPrivateKey: string,
    options?: SignOptions,
  ): string;

  export function verify(
    token: string,
    secretOrPublicKey: string,
    options?: VerifyOptions,
  ): string | JwtPayload;
}
