export interface IOAuthStatePort {
  generate(userId: string): Promise<string>;
  verify(state: string): Promise<string | null>;
  consume(state: string): Promise<string | null>;
}

export const OAUTH_STATE_PORT = Symbol('IOAuthStatePort');
