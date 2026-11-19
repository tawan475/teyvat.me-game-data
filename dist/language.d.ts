/**
 * The languages the game text is compiled in: every language the game
 * ships, as BCP 47 codes (the build maps them to the game's text maps). English is the fallback
 * everywhere: GOOD keys are made from it, and another language's file leaves
 * out what the game has no text for in that language.
 */
export type Language = 'en' | 'zh-CN' | 'zh-TW' | 'ja' | 'ko' | 'es' | 'fr' | 'ru' | 'th' | 'vi' | 'de' | 'id' | 'pt' | 'it' | 'tr';
/** Every language, English first (then the game's own order). */
export declare const LANGUAGES: readonly Language[];
/** Whether a value (a stored setting, a URL parameter) is one of LANGUAGES. */
export declare function isLanguage(value: unknown): value is Language;
