import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import DashboardBreadcrumb from "@/components/layout/dashboard/dashboard-breadcrumb"
import DashboardSidebar from "@/components/layout/dashboard/dashboard-sidebar"
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { toast } from "sonner"
import type { Metadata } from "next"

export const metadata: Metadata = {
    title: "Filmo - Trang quản trị",
    description: "Trang quản trị của Filmo",
}

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const session = await getServerSession(authOptions)
    const user = session?.user

    if (!session || !user || user.role !== "ADMIN") {
        // toast.warning("Bạn không có quyền truy cập trang này !")
        redirect("/")
    }

    return (
        <SidebarProvider>
            <DashboardSidebar />
            <main className="flex-1">
                <header className="flex h-16 shrink-0 items-center gap-2 px-2">
                    <SidebarTrigger className="-ml-1" />
                    <DashboardBreadcrumb />
                </header>
                <div className="pr-4 pl-2">{children}</div>
            </main>
        </SidebarProvider>
    )
}
