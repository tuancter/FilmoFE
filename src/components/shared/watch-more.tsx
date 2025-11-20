"use client"

import { cn } from "@/lib/utils"
import { ChevronRight } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

interface Props {
    href: string
}

export default function WatchMore({ href }: Props) {
    const [isHover, setIsHover] = useState(false)

    return (
        <Link
            href={href}
            className={cn(
                "flex h-[25px] items-center rounded-full border border-solid border-neutral-50/80 p-1 transition-all duration-500 ease-out hover:text-primary-color",
                isHover && "px-3"
            )}
            onMouseOver={() => setIsHover(true)}
            onMouseOut={() => setIsHover(false)}
        >
            {isHover && (
                <span className="cursor-pointer text-[12px] transition-opacity duration-300 starting:opacity-25">
                    Xem thêm
                </span>
            )}
            <ChevronRight size={15} />
        </Link>
    )
}
