import { customAlphabet } from "nanoid";

const alphabet = "23456789abcdefghjkmnpqrstuvwxyz";
const gen = customAlphabet(alphabet, 8);

export function newParticipantCode(): string {
  return gen();
}

export function newSessionId(): string {
  return customAlphabet("0123456789abcdef", 48)();
}

// Jeton de lien d'enquête : 31 symboles ^ 26 ≈ 129 bits, non devinable.
export function newSurveyToken(): string {
  return customAlphabet(alphabet, 26)();
}
