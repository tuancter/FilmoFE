import HomeFilmCountry from "@/components/layout/home/home-film-country"
import HomeFilmByTopic from "@/components/layout/home/home-film-by-topic"
import HomeInterestTopic from "@/components/layout/home/home-interest-topic"
import HomeTopCarosel from "@/components/layout/home/home-top-carosel"
import { sendRequest } from "@/utils/fetch.wrapper"
import { Metadata } from "next"
import HomeFilmByCountry from "@/components/layout/home/home-film-by-country"
import { getServerSession } from "next-auth"
import { authOptions } from "../api/auth/[...nextauth]/route"
import HomeContinueWatching from "@/components/layout/home/home-continue-watching"
import HomeLazyLayout from "@/components/layout/home/home-lazy-layout"
import HomeAISuggestionContent from "@/components/layout/home/home-ai-suggestion-content"

export const metadata: Metadata = {
    title: "Filmo - Nền tảng xem film chất lượng cao",
    description: "Nền tảng xem film chất lượng cao",
}

export default async function HomePage({
    params,
    searchParams,
}: {
    params: Promise<{ slug: string }>
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const session = await getServerSession(authOptions)

    const header = session
        ? {
              Authorization: `Bearer ${session.accessToken}`,
          }
        : {}

    const allTopics = await sendRequest<IResponse<IPaginate<ITopic>>>({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/topics`,
        method: "GET",
        queryParams: {
            page: 0,
            size: 1000,
        },
    }).then((res) => res.data?.content)

    // Vẫn cần fetch để lấy điều kiện (nhưng không cần invalidate - nếu sau triển khai thêm xóa history thì thêm sau)
    let watchedFilms: IFilmWatched[] | undefined
    if (session) {
        watchedFilms = await sendRequest<IResponse<IPaginate<IFilmWatched>>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/films/history`,
            method: "GET",
            headers: {
                Authorization: `Bearer ${session.accessToken}`,
            },
        }).then((res) => res.data?.content)
    }

    if (!allTopics) {
        return `Lỗi fetch data tại: "/src/app/(main)/page.tsx".`
    }

    return (
        <>
            {/* Sau triển khai thêm lazy load on scrool (updated: đã triển khai) */}
            {/* Trừ cái đầu là client component ra thì lũ sau là RSC, tự fetch data (deprecated) */}
            {/* CHANGE NOTE: fetch data kết hợp: RSC, effect, query. đã đẩy hết logic fetch data về wrapper layout component */}
            <HomeTopCarosel />
            <HomeInterestTopic className="mt-15" />
            {watchedFilms && watchedFilms.length > 0 && (
                <HomeContinueWatching className="mt-15" />
            )}

            <HomeFilmCountry className="mt-10" />

            <HomeLazyLayout className="mt-15 mb-15" topicsData={allTopics} />
        </>
    )
}
