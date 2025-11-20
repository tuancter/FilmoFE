"use client"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { MonitorSmartphone } from "lucide-react"
import { redirect } from "next/navigation"
import { toast } from "sonner"

interface Props {
    className?: string
}

export default function HeaderApp({ className }: Props) {
    const handleDownloadApp = () => {
        redirect(
            "https://play.google.com/store/apps/details?id=fr.filmotv.vod&hl=vi"
        )
    }

    return (
        <Button
            className={cn(
                className,
                "flex w-auto cursor-pointer items-center gap-2 bg-transparent p-0! hover:bg-transparent"
            )}
            onClick={handleDownloadApp}
        >
            <MonitorSmartphone
                size={30}
                className="size-auto text-primary-color/90"
            />
            <div>
                <p className="text-[12px]">Tải ứng dụng</p>
                <p className="text-left font-bold">Filmo</p>
            </div>
        </Button>
    )
}
