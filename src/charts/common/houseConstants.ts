import { HouseNo_xx } from "./types";

/**
 * Bhava keys (meaning-based). House numbers are always 1..12.
 * Keep spellings as you want in your domain.
 */
export const HOUSE_BHAVA = {
  TAN: 1,
  DHAN: 2,
  ANUJ: 3,
  MAATA: 4,
  SANTAAN: 5,
  ROG: 6,
  YUVATI: 7,
  AAYU: 8,
  BHAGYA: 9,
  KARMA: 10,
  LAABA: 11,
  KARCH: 12,
} as const satisfies Record<string, HouseNo_xx>;

export type HouseBhavaKey = keyof typeof HOUSE_BHAVA;

/** Optional: reverse lookup if you need it */
export const BHAVA_KEY_BY_HOUSE_NO: Record<HouseNo_xx, HouseBhavaKey> = {
  1: "TAN",
  2: "DHAN",
  3: "ANUJ",
  4: "MAATA",
  5: "SANTAAN",
  6: "ROG",
  7: "YUVATI",
  8: "AAYU",
  9: "BHAGYA",
  10: "KARMA",
  11: "LAABA",
  12: "KARCH",
};
