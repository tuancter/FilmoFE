"use client"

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
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import FilmHoverCardContentLg from "@/components/shared/film-hover-card-content-lg"

interface Props {
    className?: string
    filmData: IFilm[]
    queryKey: string[]
}

export default function HomeFilmByCountryItem({
    filmData,
    className,
    queryKey,
}: Props) {
    return (
        <Carousel
            // opts={{
            //     align: "start",
            // }}
            className={cn("flex-1", className)}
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
                                            film.metadata.assets.thumbnail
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
                                <FilmHoverCardContentLg
                                    filmData={film}
                                    queryKey={queryKey}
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
    )
}
