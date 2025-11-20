import DiscoverClientWrapper from "@/components/layout/discover/discover-client-wrapper"
import { sendRequest } from "@/utils/fetch.wrapper"
import { TextSearch } from "lucide-react"
import { Metadata } from "next"

export const metadata: Metadata = {
    title: "Filmo - Khám phá",
    description: "Trang khám phá film của filmo",
}

export default async function DiscoverPage({
    params,
    searchParams,
}: {
    params: Promise<{ slug: string }>
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const topicsData = await sendRequest<IResponse<IPaginate<ITopic>>>({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/topics`,
        method: "GET",
        queryParams: {
            page: 0,
            size: 10, // limit 20
            // sort default
        },
    }).then((res) => res.data?.content)

    if (!topicsData) {
        return `Lỗi fetch data tại: "/src/app/(main)/discover/page.tsx".`
    }

    return (
        <div className="mb-15 flex flex-col px-10">
            <div className="mt-25 flex items-center gap-3">
                <TextSearch />
                <h1 className="text-3xl font-bold">Duyệt tìm phim của bạn</h1>
            </div>
            <DiscoverClientWrapper topicsData={topicsData} />
        </div>
    )
}
