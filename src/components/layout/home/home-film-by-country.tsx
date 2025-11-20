"use client"

import { cn } from "@/lib/utils"
import WatchMore from "../../shared/watch-more"
import { sendRequest } from "@/utils/fetch.wrapper"
import HomeFilmByCountryItem from "./ui/home-film-by-country-item"
import { useSession } from "next-auth/react"
import SimpleLoading from "@/components/shared/simple-loading"
import { useQuery } from "@tanstack/react-query"

interface Props {
    className?: string
    title: string
    countryAlphaCode: string
}

export default function HomeFilmByCountry({
    className,
    title,
    countryAlphaCode,
}: Props) {
    const { data: session } = useSession()
    const header = session
        ? {
              Authorization: `Bearer ${session.accessToken}`,
          }
        : {}

    const queryKey = ["films", countryAlphaCode]

    const {
        isPending,
        isError,
        data: filmsData,
        error,
    } = useQuery({
        queryKey,
        queryFn: async () => {
            const filmsData = await sendRequest<IResponse<IPaginate<IFilm>>>({
                url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/films`,
                method: "GET",
                queryParams: {
                    countries: countryAlphaCode,
                    page: 0,
                    size: 5,
                },
                headers: header,
            }).then((res) => res.data?.content)

            if (!filmsData) {
                return Promise.reject(
                    new Error("Đã có lỗi xảy ra khi fetch data!")
                )
            }

            return filmsData
        },
    })

    if (isError && !filmsData) {
        return (
            <div className="mx-10 mt-15 flex h-[305px] rounded-2xl border border-neutral-500">
                <p className="m-auto">Đã có lỗi xảy ra, vui lòng thử lại :(</p>
            </div>
        )
    }

    if (isPending) {
        return (
            <div
                key={0}
                className={cn(
                    "px-10 transition-opacity duration-500 starting:opacity-0",
                    className
                )}
            >
                <div className="flex items-center gap-4">
                    <h2 className="text-2xl font-bold">{title}</h2>
                    <WatchMore
                        href={`/discover?countries=${countryAlphaCode}`}
                    />
                </div>
                <SimpleLoading className="mt-5 h-[203px]" />
            </div>
        )
    }

    if (filmsData.length < 5) {
        return (
            <div className="mx-10 mt-15 flex h-[305px] rounded-2xl border border-neutral-500">
                <p className="m-auto">Chưa đủ dữ liệu hiển thị :(</p>
            </div>
        )
    }

    return (
        <div
            key={1}
            className={cn(
                "px-10 transition-opacity duration-500 starting:opacity-0",
                className
            )}
        >
            <div className="flex items-center gap-4">
                <h2 className="text-2xl font-bold">{title}</h2>
                <WatchMore href={`/discover?countries=${countryAlphaCode}`} />
            </div>
            <HomeFilmByCountryItem
                filmData={filmsData}
                className="mt-5"
                queryKey={queryKey}
            />
        </div>
    )
}
