import { customAlphabet } from "nanoid";

const alphabet = "23456789abcdefghjkmnpqrstuvwxyz";
const gen = customAlphabet(alphabet, 8);

export function newParticipantCode(): string {
  return gen();
}

export function newSessionId(): string {
  return customAlphabet("0123456789abcdef", 48)();
}
