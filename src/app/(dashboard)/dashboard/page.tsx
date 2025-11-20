import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { toast } from "sonner"

export default async function DashboardPage({
    params,
    searchParams,
}: {
    params: Promise<{ slug: string }>
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const session = await getServerSession(authOptions)
    const user = session?.user

    if (!session || !user || user.role !== "ADMIN") {
        // toast.warning("Bạn không có quyền truy cập trang này !")
        redirect("/")
    }

    return (
        <div className="h-[calc(100%-32px)] pt-1">
            <h1 className="mt-75 text-center text-3xl font-semibold">
                Hệ thống quản lý website Filmo
            </h1>
            <p className="mt-2 text-center text-base-color">
                Điều hướng bằng thanh bên để bắt đầu
            </p>
        </div>
    )
}
