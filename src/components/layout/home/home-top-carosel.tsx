"use client"

import { revalidateFilmsTag } from "@/app/server_function/action"
import SimpleLoading from "@/components/shared/simple-loading"
import { Badge } from "@/components/ui/badge"
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    type CarouselApi,
} from "@/components/ui/carousel"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { sendRequest } from "@/utils/fetch.wrapper"
import {
    gnrAgeRestriction,
    gnrQuality,
    gnrFilmAssetsURL,
    sleep,
} from "@/utils/utils"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Heart, Info, Play } from "lucide-react"
import { useSession } from "next-auth/react"
import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { toast } from "sonner"

interface Props {
    // filmsData: IFilm[]
}

export default function HomeTopCarosel({}: Props) {
    const { data: session } = useSession()
    const queryClient = useQueryClient()

    const [api, setApi] = useState<CarouselApi>()
    const [current, setCurrent] = useState(0)
    const [count, setCount] = useState(0)

    // useEffect(() => {
    //     if (!api) {
    //         return
    //     }

    //     setCount(api.scrollSnapList().length)
    //     setCurrent(api.selectedScrollSnap() + 1)

    //     api.on("select", () => {
    //         setCurrent(api.selectedScrollSnap() + 1)
    //     })
    // }, [api])

    const header = session
        ? {
              Authorization: `Bearer ${session.accessToken}`,
          }
        : {}

    const queryKey = ["films"]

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
                headers: header,
                queryParams: {
                    page: 0,
                    size: 5,
                },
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
            <div className="transition-opacity duration-500 starting:opacity-0">
                <div className="aspect-video w-full">{error.message}</div>
            </div>
        )
    }

    if (isPending) {
        return (
            <div
                key={0}
                className="transition-opacity duration-500 starting:opacity-0"
            >
                <SimpleLoading className="aspect-video w-full" />
            </div>
        )
    }

    const handleLikeFilm = async (filmId: string) => {
        if (!session) {
            toast.warning("Bạn cần đăng nhập để sử dụng tính năng này")
            return
        }

        const res = await sendRequest<IResponse<boolean>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/films/${filmId}/favorite`,
            headers: {
                Authorization: `Bearer ${session.accessToken}`,
            },
            method: "POST",
        })

        if (!res.success) {
            toast.error(res.message)
        } else {
            revalidateFilmsTag()
            queryClient.invalidateQueries({ queryKey: ["films"] })

            if (res.data) {
                toast.success("Đã thêm phim vào danh sách yêu thích")
            } else {
                toast.success("Đã xóa phim khỏi danh sách yêu thích")
            }
        }
    }

    const handleSwitchFilm = async (index: number) => {
        if (current !== index) {
            // có thể dùng return function trong ref, tính sau, chạy đã
            const bigThumbnailRefs =
                document.getElementsByClassName("bigThumbnailRef")

            // tư duy ngược
            bigThumbnailRefs[index].classList.remove("animate-cover-fade")
            await sleep(0)

            bigThumbnailRefs[index].classList.add("animate-cover-fade")
            api?.scrollTo(index, true)

            setCurrent(index)
        }
    }

    if (filmsData.length < 5) {
        return (
            <div className="transition-opacity duration-500 starting:opacity-0">
                <div className="flex aspect-video w-full">
                    <p className="m-auto">Chưa đủ dữ liệu hiển thị :(</p>
                </div>
            </div>
        )
    }

    return (
        <div
            key={1}
            className="w-full transition-opacity duration-500 starting:opacity-0"
        >
            <Carousel
                setApi={setApi}
                className="relative w-full"
                opts={{ loop: true, watchDrag: false }}
            >
                <CarouselContent>
                    {filmsData.map((film) => (
                        <CarouselItem key={film.id} className="pl-0">
                            <div className="bigThumbnailRef relative aspect-16/9 w-full [mask-image:linear-gradient(0deg,transparent_0,black_20%,black_80%,transparent)] transition-opacity duration-300">
                                <Image
                                    src={gnrFilmAssetsURL(
                                        film.slug,
                                        film.metadata.assets.thumbnail
                                    )}
                                    alt="film big thumbnail"
                                    fill
                                    loading="eager"
                                    sizes="hihi"
                                    priority
                                    className="[mask-image:linear-gradient(90deg,transparent_10px,rgba(0,0,0,.2)_15%,black_40%,black_80%,transparent_99%)]"
                                />
                            </div>
                        </CarouselItem>
                    ))}
                </CarouselContent>

                {/* <div className="fade-overlay-v1 inset-0"></div> */}

                {/* film info */}
                <div
                    className="absolute top-0 left-0 h-full w-1/3 animate-slide-content py-20 pl-5"
                    key={filmsData[current].id}
                >
                    <div className="absolute top-1/2 w-full -translate-y-1/2 backdrop-brightness-[98%]">
                        <h2 className="text-5xl font-bold">
                            {filmsData[current].title}
                        </h2>
                        <div className="mt-5 flex gap-2 *:rounded-sm *:py-0.5 *:font-semibold">
                            <Badge className="bg-[linear-gradient(220deg,var(--primary-color),#FFF)] text-primary-button-text">
                                {gnrQuality(
                                    filmsData[current].metadata.quality
                                )}
                            </Badge>
                            <Badge className="bg-neutral-50 text-neutral-900">
                                {gnrAgeRestriction(
                                    filmsData[current].ageRestriction
                                )}
                            </Badge>
                            <Badge className="border- border-solid border-neutral-50">
                                {new Date(
                                    filmsData[current].releaseDate
                                ).getFullYear()}
                            </Badge>
                            <Badge className="border- border-solid border-primary-color bg-amber-900/10">
                                <span className="text-[10px] text-primary-color">
                                    IMDb
                                </span>{" "}
                                {filmsData[current].imdbRating}
                            </Badge>
                        </div>
                        <div className="mt-3 flex gap-2 *:rounded-sm *:bg-neutral-900/50 *:py-0.5 *:hover:bg-neutral-900/70!">
                            {filmsData[current].topics
                                .slice(0, 4)
                                .map((topic) => (
                                    <Badge key={topic.id} asChild>
                                        <Link
                                            href={`/discover?topicIds=${topic.id}`}
                                        >
                                            {topic.name}
                                        </Link>
                                    </Badge>
                                ))}
                        </div>
                        <p className="mt-8 line-clamp-3 [display:-webkit-box] overflow-hidden text-xl [text-overflow:ellipsis] [-webkit-box-orient:vertical]">
                            {filmsData[current].description}
                        </p>
                        <div className="mt-8 flex items-center gap-10">
                            <Link
                                href={`/watch/${filmsData[current].slug}`}
                                className="flex aspect-square w-[70px] rounded-full bg-[linear-gradient(39deg,rgba(254,207,89,1),rgba(255,241,204,1))] transition-shadow duration-400 hover:shadow-[0_0px_10px_8px_rgba(255,218,125,.3)]"
                            >
                                <Play
                                    className="m-auto"
                                    fill="true"
                                    strokeWidth={0}
                                    size={30}
                                />
                            </Link>
                            <div className="flex overflow-hidden rounded-full border-2 border-solid border-neutral-50/20 transition-[border-color] duration-300 *:not-nth-[2]:px-5 *:not-nth-[2]:py-3.5 hover:border-neutral-50/80 *:hover:text-primary-color *:not-nth-[2]:hover:bg-neutral-50/5">
                                <button
                                    type="button"
                                    className="cursor-pointer bg-transparent placeholder-cyan-300"
                                    onClick={() =>
                                        handleLikeFilm(filmsData[current].id)
                                    }
                                >
                                    <Heart
                                        {...(filmsData[current].liked
                                            ? {
                                                  color: "#ffd875",
                                                  fill: "#ffd875",
                                              }
                                            : {})}
                                    />
                                </button>
                                <Separator
                                    orientation="vertical"
                                    className="h-[52px]! w-0.5! bg-neutral-50/20"
                                />
                                <Link
                                    href={`/film/${filmsData[current].slug}`}
                                    className=""
                                >
                                    <Info />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>

                {/* film list thumbnails */}
                <div className="jus absolute right-10 bottom-10 flex h-10 w-1/4 gap-3">
                    {filmsData.map((film, index) => (
                        <div
                            key={film.id}
                            className={cn(
                                "relative flex-1 overflow-hidden rounded-sm transition-[outline]",
                                current === index &&
                                    "outline-2 outline-neutral-50/80 outline-solid"
                            )}
                            onClick={() => handleSwitchFilm(index)}
                        >
                            <Image
                                src={gnrFilmAssetsURL(
                                    film.slug,
                                    film.metadata.assets.thumbnail
                                )}
                                alt="film mini thumbnail"
                                fill
                                className="cursor-pointer object-cover"
                                sizes="hihi"
                            />
                        </div>
                    ))}
                </div>
            </Carousel>
        </div>
    )
}
