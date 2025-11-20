"use client"

import { createContext, use } from "react"
import { useInView } from "react-intersection-observer"

interface FooterObserverContext {
    ref: (node?: Element | null | undefined) => void
    inView: boolean
    entry: IntersectionObserverEntry | undefined
}

const FooterObserverContext = createContext<FooterObserverContext | null>(null)

export default function FooterObserverProvider({
    children,
}: {
    children: React.ReactNode
}) {
    const [ref, inView, entry] = useInView()

    return (
        <FooterObserverContext value={{ ref, inView, entry }}>
            {children}
        </FooterObserverContext>
    )
}

export function useFooterObserver() {
    const context = use(FooterObserverContext)
    if (!context) {
        throw new Error(
            "useFooterObserver must be used within FooterObserverProvider"
        )
    }
    return context
}
