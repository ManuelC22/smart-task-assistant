import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import { IOAuthStatePort } from '../../application/ports/oauth-state.port';

interface StateEntry {
  userId: string;
  expiresAt: Date;
}

@Injectable()
export class InMemoryOAuthStateAdapter implements IOAuthStatePort {
  private readonly store = new Map<string, StateEntry>();
  private readonly TTL_MS = 10 * 60 * 1000; // 10 minutes

  generate(userId: string): Promise<string> {
    const state = crypto.randomBytes(32).toString('hex');
    this.store.set(state, { userId, expiresAt: new Date(Date.now() + this.TTL_MS) });
    return Promise.resolve(state);
  }

  verify(state: string): Promise<string | null> {
    const entry = this.store.get(state);
    if (!entry) return Promise.resolve(null);
    if (entry.expiresAt < new Date()) {
      this.store.delete(state);
      return Promise.resolve(null);
    }
    return Promise.resolve(entry.userId);
  }

  async consume(state: string): Promise<string | null> {
    const userId = await this.verify(state);
    if (userId) this.store.delete(state);
    return userId;
  }
}
