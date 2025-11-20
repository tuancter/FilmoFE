"use client"

import { createContext, Dispatch, SetStateAction, use, useState } from "react"

interface AuthModalContext {
    isAuthModalOpen: boolean
    setIsAuthModalOpen: Dispatch<SetStateAction<boolean>>
}

const AuthModalContext = createContext<AuthModalContext | null>(null)

export default function AuthModalProvider({
    children,
}: {
    children: React.ReactNode
}) {
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)

    return (
        <AuthModalContext value={{ isAuthModalOpen, setIsAuthModalOpen }}>
            {children}
        </AuthModalContext>
    )
}

export function useAuthModal() {
    const context = use(AuthModalContext)
    if (!context) {
        throw new Error("useAuthModal must be used within AuthModalProvider")
    }
    return context
}
