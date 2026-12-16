"use client"

import { ThemeProvider as NextThemesProvider } from "next-themes"

// shadcn has no theme provider component; this thin client wrapper around next-themes is required for the mode toggle.
export function ThemeProvider({
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props} />
}
