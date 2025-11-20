"use client"

import {
    Breadcrumb,
    BreadcrumbEllipsis,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

import Link from "next/link"
import { cn } from "@/lib/utils"
import { usePathname } from "next/navigation"
import { spt_menu_items, system_menu_items } from "./dashboard-sidebar"
import { Separator } from "@/components/ui/separator"

interface Props {
    className?: string
}

export const BreadcrumbMap = [...system_menu_items, ...spt_menu_items]

export default function DashboardBreadcrumb({ className }: Props) {
    const pathname = usePathname()

    if (pathname === "/dashboard") {
        return
    }

    const currentBreadcrumb = BreadcrumbMap.find(
        (item) => item.url === pathname
    )?.title
    if (!currentBreadcrumb) {
        return "Nếu thấy dòng này -> thiếu breadcrumb map"
    }

    return (
        <div className="flex items-center gap-2 transition-opacity duration-500 starting:opacity-0">
            <Separator
                orientation="vertical"
                className="mr-2 data-[orientation=vertical]:h-4"
            />
            <Breadcrumb className={cn(className)}>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink asChild>
                            <Link href="/dashboard">Dashboard</Link>
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>{currentBreadcrumb}</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
        </div>
    )
}
