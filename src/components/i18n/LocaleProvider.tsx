"use client";

import { createContext, useContext, type ReactNode } from "react";

/**
 * The site is English-only: the Khmer translation and language switcher were
 * removed. The provider is kept so section components can read a stable
 * `locale` value without further churn.
 */
export type Locale = "en";

type LocaleContextValue = {
  locale: Locale;
};

const LocaleContext = createContext<LocaleContextValue>({
  locale: "en",
});

export function LocaleProvider({ children }: { children: ReactNode }) {
  return (
    <LocaleContext.Provider value={{ locale: "en" }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  return useContext(LocaleContext);
}
