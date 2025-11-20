import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import DashboardActorTable, {
    columns,
} from "@/components/layout/dashboard/actor/dashboard-actor-table"
import { sendRequest } from "@/utils/fetch.wrapper"
import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"

export default async function DashboardUserPage({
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

    const actorsData = await sendRequest<IResponse<IPaginate<IActor>>>({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/actors`,
        method: "GET",
        headers: {
            Authorization: `Bearer ${session.accessToken}`,
        },
        queryParams: {
            page: 0,
            size: 100, // lấy 100 bản ghi đầu tiên
        },
        nextOption: {
            next: {
                tags: ["actors"],
            },
        },
    }).then((res) => res.data?.content)

    if (!actorsData) {
        return "Lỗi fetch data"
    }

    return (
        <div
            key={1}
            className="container mx-auto transition-opacity duration-500 starting:opacity-0"
        >
            <h1 className="mb-1 text-2xl font-semibold">Quản lý diễn viên</h1>
            <DashboardActorTable columns={columns} data={actorsData} />
        </div>
    )
}
