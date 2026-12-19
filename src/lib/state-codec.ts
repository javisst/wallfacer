import {
  compressToEncodedURIComponent,
  decompressFromEncodedURIComponent,
} from 'lz-string';
import { validateGameState, type GameState } from './game';

export function encodeGameState(state: GameState): string {
  return compressToEncodedURIComponent(JSON.stringify(state));
}

export function decodeGameState(encoded: string): GameState {
  try {
    const json = decompressFromEncodedURIComponent(encoded);
    if (!json) throw new Error('Empty decompressed state');
    const value: unknown = JSON.parse(json);
    const error = validateGameState(value);
    if (error) throw new Error(error);
    return value as GameState;
  } catch {
    throw new Error('Invalid or malformed game state');
  }
}
