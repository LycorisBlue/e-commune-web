"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ComponentProps } from "react";

/**
 * Wrapper minimal autour de `next-themes`.
 *
 * Monté dans `app/layout.tsx`. Bascule la classe `dark` sur `<html>`
 * pour que les tokens shadcn (`--background`, `--foreground`, etc.) prennent
 * la bonne valeur en light / dark.
 */
export function ThemeProvider({
  children,
  ...props
}: ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      disableTransitionOnChange
      {...props}
    >
      {children}
    </NextThemesProvider>
  );
}
