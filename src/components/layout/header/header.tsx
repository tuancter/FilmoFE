"use client"

import Image from "next/image"
import Link from "next/link"
import HeaderSearch from "./header-search"
import { useEffect, useState } from "react"
import HeaderNav from "./header-nav"
import HeaderAuth from "./header-auth-modal"
import { useSession } from "next-auth/react"
import HeaderMember from "./header-member"
import { cn } from "@/lib/utils"
import HeaderNotification from "./header-notification"
import HeaderApp from "./header-app"

interface Props {
    topicsData: ITopic[]
}

export default function Header({ topicsData }: Props) {
    const { data: session } = useSession()

    const [isOnTop, setIsOnTop] = useState(true)

    useEffect(() => {
        const checkIsOnTop = () => {
            ;+window.scrollY >= 10 ? setIsOnTop(false) : setIsOnTop(true)
        }
        // check on hard navigate
        checkIsOnTop()

        window.addEventListener("scroll", checkIsOnTop, { passive: true })

        return () => {
            window.removeEventListener("scroll", checkIsOnTop)
        }
    }, [])

    return (
        <div
            className={cn(
                "fixed right-0 left-0 z-9999 max-w-[calc(100vw-5px)] px-5 py-3 transition-[background-color,backdrop-filter] duration-500",
                !isOnTop && "bg-[#0f111af2]/90 backdrop-blur-[5px]"
            )}
        >
            <div className="flex items-center">
                <Link href={"/"} className="relative aspect-1780/683 h-8">
                    <Image
                        src={"/logo/filmo_light.png"}
                        alt="logo"
                        fill
                        loading="eager" // tránh flick
                        priority // tắt warning
                        sizes="hihi" // tắt warning
                    />
                </Link>
                <HeaderSearch
                    className={cn("ml-8", session ? "w-[500px]" : "w-[450px]")}
                />
                <HeaderNav topicsData={topicsData} className={"ml-8"} />
                <HeaderApp className="ml-8.5" />
                {session && <HeaderNotification className="ml-auto" />}
                <div className={cn("ml-auto", session && "ml-8")}>
                    {session ? <HeaderMember /> : <HeaderAuth />}
                </div>
            </div>
        </div>
    )
}
