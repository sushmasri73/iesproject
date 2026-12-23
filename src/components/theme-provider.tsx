"use client"

import * as React from "react"

type Theme = "light" | "dark" | "system"

interface ThemeContextValue {
  theme: Theme
  setTheme: (theme: Theme) => void
  resolvedTheme: string
  mounted: boolean
}

const ThemeContext = React.createContext<ThemeContextValue>({
  theme: "dark",
  setTheme: () => {},
  resolvedTheme: "dark",
  mounted: false,
})

export function useTheme() {
  return React.useContext(ThemeContext)
}

function getSystemTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "dark"
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

function resolveTheme(theme: Theme): "light" | "dark" {
  if (theme === "system") return getSystemTheme()
  return theme
}

interface ThemeProviderProps {
  children: React.ReactNode
  attribute?: string
  defaultTheme?: Theme
  enableSystem?: boolean
  disableTransitionOnChange?: boolean
}

export function ThemeProvider({
  children,
  attribute = "class",
  defaultTheme = "dark",
  enableSystem = true,
  disableTransitionOnChange = false,
}: ThemeProviderProps) {
  // Always initialize with defaultTheme for SSR & hydration consistency
  const [theme, setThemeState] = React.useState<Theme>(defaultTheme)
  const [mounted, setMounted] = React.useState(false)

  // Sync with localStorage on client mount
  React.useEffect(() => {
    try {
      const stored = localStorage.getItem("theme") as Theme | null
      if (stored === "light" || stored === "dark" || stored === "system") {
        setThemeState(stored)
      }
    } catch {}
    setMounted(true)
  }, [])

  const resolved = resolveTheme(theme)

  const setTheme = React.useCallback((newTheme: Theme) => {
    setThemeState(newTheme)
    try {
      localStorage.setItem("theme", newTheme)
    } catch {}
  }, [])

  // Apply theme class to <html>
  React.useEffect(() => {
    if (!mounted) return

    const root = document.documentElement
    const actualTheme = resolveTheme(theme)

    if (disableTransitionOnChange) {
      root.style.setProperty("transition", "none")
    }

    if (attribute === "class") {
      root.classList.remove("light", "dark")
      root.classList.add(actualTheme)
    } else {
      root.setAttribute(attribute, actualTheme)
    }

    if (disableTransitionOnChange) {
      void root.offsetHeight
      root.style.removeProperty("transition")
    }
  }, [theme, attribute, disableTransitionOnChange, mounted])

  // Listen for system theme changes
  React.useEffect(() => {
    if (!enableSystem || !mounted) return
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    const handler = () => {
      if (theme === "system") {
        const root = document.documentElement
        const newResolved = getSystemTheme()
        root.classList.remove("light", "dark")
        root.classList.add(newResolved)
      }
    }
    mq.addEventListener("change", handler)
    return () => mq.removeEventListener("change", handler)
  }, [theme, enableSystem, mounted])

  const contextValue = React.useMemo<ThemeContextValue>(
    () => ({ theme, setTheme, resolvedTheme: resolved, mounted }),
    [theme, setTheme, resolved, mounted]
  )

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  )
}
