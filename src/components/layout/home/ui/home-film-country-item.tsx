"use client"

import { ChevronRight } from "lucide-react"
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel"
import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from "@/components/ui/hover-card"

import Image from "next/image"
import { convertDuration, gnrFilmAssetsURL } from "@/utils/utils"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import FilmHoverCardContentMd from "../../../shared/film-hover-card-content-md"

interface Props {
    title: string
    titleBg: string
    countryAlphaCode: string
    filmData: IFilm[]
    className?: string
}

export default function HomeFilmCountryItem({
    title,
    titleBg,
    countryAlphaCode,
    filmData,
    className,
}: Props) {
    if (filmData.length < 5) {
    }

    return (
        <div
            className={cn("flex items-center justify-between gap-4", className)}
        >
            <div className="max-w-[184px] pr-10 pl-4">
                <h2
                    className="block text-2xl font-bold text-transparent"
                    style={{
                        background: titleBg,
                        backgroundClip: "text",
                        backgroundRepeat: "repeat",
                    }}
                >
                    {title}
                </h2>
                <Link
                    href={`/discover?countries=${countryAlphaCode}`}
                    className="mt-2 flex items-center"
                >
                    <span>Xem toàn bộ</span>
                    <ChevronRight size={18} />
                </Link>
            </div>
            {filmData.length < 5 ? (
                <div className="flex h-[253px] flex-1 rounded-2xl border border-neutral-500">
                    <p className="m-auto">Chưa đủ dữ liệu hiển thị :(</p>
                </div>
            ) : (
                <Carousel
                    // opts={{
                    //     align: "start",
                    // }}
                    className="flex-1"
                >
                    <CarouselContent>
                        {filmData.map((film, index) => (
                            <CarouselItem
                                key={index}
                                className="md:basis-1/2 lg:basis-1/3"
                            >
                                <HoverCard>
                                    <HoverCardTrigger>
                                        <div className="relative h-[203px]">
                                            <Image
                                                src={gnrFilmAssetsURL(
                                                    film.slug,
                                                    film.metadata.assets
                                                        .thumbnail
                                                )}
                                                alt="film image"
                                                fill
                                                sizes="hihi"
                                                className="rounded-2xl object-cover"
                                            />
                                            <div className="absolute bottom-2 left-2 flex gap-1">
                                                <Badge className="bg-neutral-50/80 font-semibold text-primary-button-text">
                                                    {new Date(
                                                        film.releaseDate
                                                    ).getFullYear()}
                                                </Badge>
                                                <Badge className="bg-neutral-900/50 px-1">
                                                    {convertDuration(
                                                        film.metadata.duration
                                                    )}
                                                </Badge>
                                            </div>
                                        </div>
                                    </HoverCardTrigger>
                                    <HoverCardContent
                                        sideOffset={-300}
                                        className="w-auto border-none p-0 [animation-duration:.3s]!"
                                    >
                                        <FilmHoverCardContentMd
                                            filmData={film}
                                        />
                                    </HoverCardContent>
                                </HoverCard>
                                <div className="mt-2 pl-2">
                                    <h3 className="text-[14px] font-semibold">
                                        {film.title}
                                    </h3>
                                    <span className="text-[13px] text-neutral-50/50">
                                        {film.englishTitle}
                                    </span>
                                </div>
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                    <CarouselPrevious className="top-[112px] -left-4 text-neutral-900" />
                    <CarouselNext className="top-[112px] -right-4 text-neutral-900" />
                </Carousel>
            )}
        </div>
    )
}
