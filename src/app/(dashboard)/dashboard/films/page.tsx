import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import DashboardFilmTable, {
    columns,
} from "@/components/layout/dashboard/film/dashboard-film-table"
import { sendRequest } from "@/utils/fetch.wrapper"
import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"

export default async function DashboardFilmPage({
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

    const filmsData = await sendRequest<IResponse<IPaginate<IFilm>>>({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/films`,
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
                tags: ["films"],
            },
        },
    }).then((res) => res.data?.content)

    if (!filmsData) {
        return "Lỗi fetch data"
    }

    return (
        <div
            key={1}
            className="container mx-auto transition-opacity duration-500 starting:opacity-0"
        >
            <h1 className="mb-1 text-2xl font-semibold">Quản lý phim</h1>
            <DashboardFilmTable columns={columns} data={filmsData} />
        </div>
    )
}
