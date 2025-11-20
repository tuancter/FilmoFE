import { cn } from "@/lib/utils"
import Image from "next/image"
import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from "@/components/ui/hover-card"
import { gnrFilmAssetsURL } from "@/utils/utils"
import Link from "next/link"
import FilmHoverCardContentSm from "./film-hover-card-content-sm"

interface Props {
    className?: string
    filmData: IFilm
}

export default function FilmGridItem({ className, filmData }: Props) {
    return (
        <div className="flex max-w-[194px] flex-col items-center">
            <HoverCard>
                <HoverCardTrigger>
                    <div className={cn("group relative block", className)}>
                        <Image
                            src={gnrFilmAssetsURL(
                                filmData.slug,
                                filmData.metadata.assets.poster
                            )}
                            alt="film image"
                            fill
                            className="rounded-md object-cover transition-[filter] duration-400 group-hover:brightness-90"
                            priority
                            sizes="hihi"
                        />
                    </div>
                </HoverCardTrigger>
                <HoverCardContent
                    sideOffset={-310}
                    className="w-auto border-none p-0 [animation-duration:.3s]!"
                >
                    <FilmHoverCardContentSm filmData={filmData} />
                </HoverCardContent>
            </HoverCard>
            <div className="mt-3 *:text-center">
                <Link
                    href={`/film/${filmData.slug}`}
                    className="block text-neutral-50/80"
                >
                    {filmData.title}
                </Link>
                <p className="mt-0.5 text-[12.6px] text-base-color">
                    {filmData.englishTitle}
                </p>
            </div>
        </div>
    )
}
