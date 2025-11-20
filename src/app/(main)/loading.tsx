import { Skeleton } from "@/components/ui/skeleton"
import Image from "next/image"

export default function Loading() {
    // Or a custom loading skeleton component
    return (
        <div className="flex h-screen w-screen bg-(--bg-color)">
            <div className="m-auto">
                <div className="relative m-auto aspect-1780/683 h-20 animate-ping">
                    <Image
                        src={"/logo/filmo_light.png"}
                        alt="logo"
                        fill
                        loading="eager" // tránh flick
                        priority // tắt warning
                        sizes="hihi" // tắt warning
                    />
                </div>
            </div>
        </div>
    )
}
