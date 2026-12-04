import type { LanguageCode } from "../languages/languages";
import { EN_STRINGS, type AppStrings } from "./en";
import { HI_STRINGS } from "./hi";

const STRING_TABLES: Record<LanguageCode, AppStrings> = {
  en: EN_STRINGS,
  hi: HI_STRINGS,
};

export function getStrings(language: LanguageCode): AppStrings {
  return STRING_TABLES[language] ?? EN_STRINGS;
}

export { EN_STRINGS, HI_STRINGS, type AppStrings };
