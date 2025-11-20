"use client"

import { useFooterObserver } from "@/components/provider/footer.observer.provider"
import { cn } from "@/lib/utils"
import dynamic from "next/dynamic"
import { useEffect, useState } from "react"
import SimpleLoading from "../../shared/simple-loading"

const HomeFilmByTopic = dynamic(
    () => import("@/components/layout/home/home-film-by-topic"),
    {
        loading: () => <SimpleLoading className="h-[530px]" />,
    }
)
const HomeFilmByCountry = dynamic(
    () => import("@/components/layout/home/home-film-by-country"),
    {
        loading: () => <SimpleLoading className="h-[305px]" />,
    }
)

const HomeAISuggestionContent = dynamic(
    () => import("@/components/layout/home/home-ai-suggestion-content"),
    {
        loading: () => <SimpleLoading className="h-[305px]" />,
    }
)

interface Props {
    className?: string
    topicsData: ITopic[]
}

export default function HomeLazyLayout({ className, topicsData }: Props) {
    const [loadedComponentsCount, setLoadedComponentsCount] = useState(0)
    const { ref, inView, entry } = useFooterObserver()

    useEffect(() => {
        if (inView && loadedComponentsCount < 8) {
            setLoadedComponentsCount((c) => c + 1)
        }
    }, [inView])

    return (
        <div className={cn(className)}>
            {loadedComponentsCount >= 1 && (
                <HomeFilmByTopic
                    topic={topicsData[1]}
                    title={`Top 10 phim ${topicsData[0].name.toLowerCase()} hôm nay`}
                />
            )}
            {loadedComponentsCount >= 2 && (
                <HomeFilmByCountry
                    className="mt-15"
                    title="Phim Trung Mới Hot Hòn Họt"
                    countryAlphaCode="CN"
                />
            )}

            {loadedComponentsCount >= 3 && (
                <HomeFilmByTopic
                    className="mt-15"
                    topic={topicsData[1]}
                    title={`Top 10 phim ${topicsData[1].name.toLowerCase()} hôm nay`}
                />
            )}
            {loadedComponentsCount >= 4 && (
                <HomeFilmByCountry
                    className="mt-15"
                    title="Phim Hàn Mới Siêu Tình Cảm"
                    countryAlphaCode="KR"
                />
            )}

            {loadedComponentsCount >= 5 && (
                <HomeFilmByTopic
                    className="mt-15"
                    topic={topicsData[1]}
                    title={`Top 10 phim ${topicsData[2].name.toLowerCase()} hôm nay`}
                />
            )}
            {loadedComponentsCount >= 6 && (
                <HomeFilmByCountry
                    className="mt-15"
                    title="Phim Nhật Khuấy Đảo Màn Ảnh Rộng"
                    countryAlphaCode="JP"
                />
            )}

            {loadedComponentsCount >= 7 && (
                <HomeAISuggestionContent className="mt-15" />
            )}
        </div>
    )
}
