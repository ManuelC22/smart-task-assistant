export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  refreshTokenExpiresAt: Date;
}

export interface AccessTokenPayload {
  sub: string;
  email: string;
}

export interface ITokenService {
  generateTokenPair(userId: string, email: string): TokenPair;
  verifyAccessToken(token: string): AccessTokenPayload;
}

export const TOKEN_SERVICE = Symbol('ITokenService');
