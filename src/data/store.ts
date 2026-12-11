import { Store } from '../models/types';
import { buildSeed } from './seed';

// In-memory data. Restarting the server resets everything back to the seed data.
let store: Store = buildSeed();

export function getStore(): Store {
  return store;
}

export function resetStore(): void {
  store = buildSeed();
}
