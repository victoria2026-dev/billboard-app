import type { Metadata } from "next"
import "./globals.css"
import { MockUserProvider } from "@/context/mock-user-context"
import { Toaster } from "@/components/ui/sonner"
import { ThemeProvider } from "@/components/theme-provider"

export const metadata: Metadata = {
  title: "Billboard — Paking Duck",
  description: "Content operations tracker for the Paking Duck team.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="light" storageKey="billboard:theme">
          <MockUserProvider>
            {children}
            <Toaster />
          </MockUserProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
