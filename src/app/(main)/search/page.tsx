import SearchClientWrapper from "@/components/layout/search/search-client-wrapper"
import { sendRequest } from "@/utils/fetch.wrapper"
import { TextSearch } from "lucide-react"
import { Metadata, ResolvingMetadata } from "next"

type Props = {
    params: Promise<{ slug: string }>
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export async function generateMetadata(
    { params, searchParams }: Props,
    parent: ResolvingMetadata
): Promise<Metadata> {
    // read route params
    const searchKeyword =
        ((await searchParams).keyword as string | undefined) || ""

    return {
        title: `Tìm kiếm - kết quả cho "${searchKeyword}"`,
        description: "Trang tìm kiếm của Filmo",
    }
}

export default async function SearchPage({
    params,
    searchParams,
}: {
    params: Promise<{ slug: string }>
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const searchKeyword =
        ((await searchParams).keyword as string | undefined) || ""

    const topicsData = await sendRequest<IResponse<IPaginate<ITopic>>>({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/topics`,
        method: "GET",
        queryParams: {
            page: 0,
            size: 10, // limit 10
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
                <h1 className="text-3xl font-bold">{`Kết quả tìm kiếm "${searchKeyword}"`}</h1>
            </div>
            <SearchClientWrapper topicsData={topicsData} />
        </div>
    )
}
