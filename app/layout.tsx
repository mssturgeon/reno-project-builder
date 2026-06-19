import type { Metadata } from "next"
import { Geist } from "next/font/google"
import { ClerkProvider } from "@clerk/nextjs"
import { shadcn } from "@clerk/ui/themes"
import { Toaster } from "@/components/ui/sonner"
import "./globals.css"

const geist = Geist({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Reno Project Builder",
  description: "Plan home renovation projects with materials, pricing, and AI gap analysis",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider appearance={{ theme: shadcn }}>
      <html lang="en" className={geist.className}>
        <body className="min-h-screen bg-background">
          {children}
          <Toaster />
        </body>
      </html>
    </ClerkProvider>
  )
}
