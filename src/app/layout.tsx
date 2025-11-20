import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import NextAuthProvider from "@/lib/nextauth.provider"
import { Toaster } from "@/components/ui/sonner"
import { getServerSession } from "next-auth"
import NextJs from "@/utils/utils"
import { authOptions } from "./api/auth/[...nextauth]/route"
import TanstackQueryProvider from "@/components/provider/tanstack-query.provider"
import NotSupportMobileView from "@/components/shared/not-support-mobile-view"

// const geistSans = Geist({
//   variable: "--font-geist-sans",
//   subsets: ["latin"],
// });

// const geistMono = Geist_Mono({
//   variable: "--font-geist-mono",
//   subsets: ["latin"],
// });

export const metadata: Metadata = {
    title: "Filmo",
    description: "Nền tảng xem film chất lượng cao",
}

export default async function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode
}>) {
    const session = await getServerSession(authOptions)

    return (
        // only one-level depth, vẫn warning
        <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
            <body className="max-xl:overflow-hidden">
                <NextAuthProvider session={session}>
                    {NextJs() && (
                        <TanstackQueryProvider>
                            {children}
                        </TanstackQueryProvider>
                    )}
                    <Toaster position="bottom-right" richColors />
                    <NotSupportMobileView />
                </NextAuthProvider>
            </body>
        </html>
    )
}
