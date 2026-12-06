import en from "@/locales/en.json";
import fr from "@/locales/fr.json";
import he from "@/locales/he.json";
import pa from "@/locales/pa.json";

export const dictionaries = { en, fr, pa, he };

export type Locale = keyof typeof dictionaries;
export type TranslationDictionary = (typeof dictionaries)[Locale];

export const defaultLocale: Locale = "en";

export function isLocale(value: string): value is Locale {
  return Object.prototype.hasOwnProperty.call(dictionaries, value);
}

export function getDictionary(locale: Locale): TranslationDictionary {
  return dictionaries[locale];
}

export function getNestedValue(
  dictionary: TranslationDictionary,
  key: string,
): string {
  const value = key.split(".").reduce<unknown>((acc, part) => {
    if (acc && typeof acc === "object" && part in acc) {
      return (acc as Record<string, unknown>)[part];
    }
    return undefined;
  }, dictionary);

  return typeof value === "string" ? value : key;
}
