import {LOCALES} from "@/constants";

export type TLocale = typeof LOCALES[keyof typeof LOCALES]["value"];