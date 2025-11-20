"use client"

import { cn } from "@/lib/utils"
import { sendRequest } from "@/utils/fetch.wrapper"
import {
    convertDuration,
    gnrAgeRestriction,
    gnrFilmAssetsURL,
} from "@/utils/utils"
import { Dot } from "lucide-react"
import Image from "next/image"

import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from "@/components/ui/hover-card"
import FilmHoverCardContentMd from "../../shared/film-hover-card-content-md"
import { useSession } from "next-auth/react"
import SimpleLoading from "@/components/shared/simple-loading"
import { useQuery } from "@tanstack/react-query"

const clipPath = [
    "polygon(94.239% 100%,5.761% 100%,5.761% 100%,4.826% 99.95%,3.94% 99.803%,3.113% 99.569%,2.358% 99.256%,1.687% 98.87%,1.111% 98.421%,.643% 97.915%,.294% 97.362%,.075% 96.768%,0 96.142%,0 3.858%,0 3.858%,.087% 3.185%,.338% 2.552%,.737% 1.968%,1.269% 1.442%,1.92% .984%,2.672% .602%,3.512% .306%,4.423% .105%,5.391% .008%,6.4% .024%,94.879% 6.625%,94.879% 6.625%,95.731% 6.732%,96.532% 6.919%,97.272% 7.178%,97.942% 7.503%,98.533% 7.887%,99.038% 8.323%,99.445% 8.805%,99.747% 9.326%,99.935% 9.88%,100% 10.459%,100% 96.142%,100% 96.142%,99.925% 96.768%,99.706% 97.362%,99.357% 97.915%,98.889% 98.421%,98.313% 98.87%,97.642% 99.256%,96.887% 99.569%,96.06% 99.803%,95.174% 99.95%,94.239% 100%)",
    "polygon(5.761% 100%,94.239% 100%,94.239% 100%,95.174% 99.95%,96.06% 99.803%,96.887% 99.569%,97.642% 99.256%,98.313% 98.87%,98.889% 98.421%,99.357% 97.915%,99.706% 97.362%,99.925% 96.768%,100% 96.142%,100% 3.858%,100% 3.858%,99.913% 3.185%,99.662% 2.552%,99.263% 1.968%,98.731% 1.442%,98.08% .984%,97.328% .602%,96.488% .306%,95.577% .105%,94.609% .008%,93.6% .024%,5.121% 6.625%,5.121% 6.625%,4.269% 6.732%,3.468% 6.919%,2.728% 7.178%,2.058% 7.503%,1.467% 7.887%,.962% 8.323%,.555% 8.805%,.253% 9.326%,.065% 9.88%,0 10.459%,0 96.142%,0 96.142%,.075% 96.768%,.294% 97.362%,.643% 97.915%,1.111% 98.421%,1.687% 98.87%,2.358% 99.256%,3.113% 99.569%,3.94% 99.803%,4.826% 99.95%,5.761% 100%)",
]

interface Props {
    className?: string
    title: string
    topic: ITopic
}

export default function HomeFilmByTopic({ className, title, topic }: Props) {
    const { data: session } = useSession()
    const header = session
        ? {
              Authorization: `Bearer ${session.accessToken}`,
          }
        : {}

    const queryKey = ["films", topic.id]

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
                    page: 0,
                    size: 5,
                    topicIds: topic.id,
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
            <div className="mx-10 mt-15 flex h-[478px] rounded-2xl border border-neutral-500">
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
                <h2 className="text-2xl font-bold">{title}</h2>
                <SimpleLoading className="mt-5 h-[478px]" />
            </div>
        )
    }

    if (filmsData.length < 5) {
        return (
            <div className="mx-10 mt-15 flex h-[478px] rounded-2xl border border-neutral-500">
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
            <h2 className="text-2xl font-bold">{title}</h2>
            <div className="mt-5 flex gap-3">
                {filmsData.map((film, index) => (
                    <div key={film.id} className="flex-1">
                        <HoverCard>
                            <HoverCardTrigger>
                                <div
                                    className="relative h-[400px] transition-transform duration-500 hover:scale-[1.03]"
                                    style={{
                                        clipPath:
                                            index % 2 === 0
                                                ? clipPath[0]
                                                : clipPath[1],
                                    }}
                                >
                                    <Image
                                        src={gnrFilmAssetsURL(
                                            film.slug,
                                            film.metadata.assets.poster
                                        )}
                                        alt="film thumbnail"
                                        fill
                                        priority
                                        sizes="hihi"
                                        className="rounded-2xl object-cover"
                                    />
                                </div>
                            </HoverCardTrigger>
                            <HoverCardContent
                                sideOffset={-410}
                                // avoidCollisions={false}
                                className="w-auto border-none p-0 [animation-duration:.3s]!"
                            >
                                <FilmHoverCardContentMd
                                    filmData={film}
                                    queryKey={queryKey}
                                />
                            </HoverCardContent>
                        </HoverCard>
                        <div className="mt-3 flex gap-4">
                            <span className="bg-[linear-gradient(39deg,rgba(254,207,89,1),rgba(255,241,204,1))] bg-clip-text pl-2 text-6xl font-bold text-transparent">
                                {index + 1}
                            </span>
                            <div>
                                <h2 className="text-[15px]">{film.title}</h2>
                                <p className="text-[13px] text-neutral-50/50">
                                    {film.englishTitle}
                                </p>
                                <div className="flex text-[14px]">
                                    <span>
                                        {gnrAgeRestriction(film.ageRestriction)}
                                    </span>
                                    <Dot className="text-[#666]" />
                                    <span>
                                        {convertDuration(
                                            film.metadata.duration
                                        )}
                                    </span>
                                    <Dot className="text-[#666]" />
                                    <span>
                                        T
                                        {new Date(film.releaseDate).getMonth() +
                                            1}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
