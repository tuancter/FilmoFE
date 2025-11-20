import { Badge } from "@/components/ui/badge"
import {
    convertDuration,
    gnrAgeRestriction,
    gnrAvatarURL,
    gnrCountryVietName,
    gnrFilmAssetsURL,
    gnrQuality,
    gnrSlugURL,
} from "@/utils/utils"
import Image from "next/image"
import Link from "next/link"

interface Props {
    filmData: IFilm
}

export default function FilmInfoSection({ filmData }: Props) {
    return (
        <>
            <div className="relative h-[240px] w-[160px] brightness-90">
                <Image
                    src={gnrFilmAssetsURL(
                        filmData.slug,
                        filmData.metadata.assets.poster
                    )}
                    alt="film big thumbnail"
                    fill
                    loading="eager"
                    sizes="hihi"
                    priority
                    className="rounded-md object-cover"
                />
            </div>
            <h1 className="mt-4.5 text-2xl font-bold text-neutral-50">
                {filmData.title}
            </h1>
            <p className="mt-4 text-primary-color">{filmData.englishTitle}</p>
            <div className="mt-5 flex gap-2 *:rounded-sm *:py-0.5 *:font-semibold">
                <Badge className="border- border-solid border-primary-color bg-amber-900/10">
                    <span className="text-[10px] text-primary-color">IMDb</span>{" "}
                    {filmData.imdbRating}
                </Badge>
                <Badge className="bg-[linear-gradient(220deg,var(--primary-color),#FFF)] text-primary-button-text">
                    {gnrQuality(filmData.metadata.quality)}
                </Badge>
                <Badge className="bg-neutral-50 text-neutral-900">
                    {gnrAgeRestriction(filmData.ageRestriction)}
                </Badge>
                <Badge className="border- border-solid border-neutral-50">
                    {new Date(filmData.releaseDate).getFullYear()}
                </Badge>
            </div>
            <div className="mt-3 flex gap-2 *:rounded-sm *:bg-[#ffffff10] *:py-0.5 *:hover:bg-neutral-700/70!">
                {filmData.topics.slice(0, 4).map((topic) => (
                    <Badge key={topic.id} asChild>
                        <Link href={`/discover?topicIds=${topic.id}`}>
                            {topic.name}
                        </Link>
                    </Badge>
                ))}
            </div>
            <p className="mt-5 font-semibold">Giới thiệu:</p>
            <p className="max-w-[360px]/[22.4px] mt-3 text-base-color">
                {filmData.description}
            </p>
            <p className="mt-5 font-semibold text-neutral-50">
                Thời lượng:{" "}
                <span className="text-base-color">
                    {convertDuration(filmData.metadata.duration)}
                </span>
            </p>
            <p className="mt-5 font-semibold text-neutral-50">
                Quốc gia:{" "}
                <span className="font-normal text-neutral-50/90">
                    {gnrCountryVietName(filmData.country)}
                </span>
            </p>
            <p className="mt-5 font-semibold text-neutral-50">
                Sản xuất:{" "}
                <span className="font-normal text-neutral-50/90">
                    {filmData.author}
                </span>
            </p>
            <p className="mt-10 text-[22.4px] font-semibold text-neutral-50">
                Diễn viên
            </p>
            <div className="mt-4 grid max-w-[360px] grid-cols-3 gap-6">
                {filmData.actors.map((actor) => (
                    <Link
                        href={`/actor/${gnrSlugURL(actor.name, actor.id)}`}
                        key={actor.id}
                        className="flex flex-col items-center"
                    >
                        <Image
                            src={gnrAvatarURL(actor.avatarURL)}
                            alt="actor image"
                            width={80}
                            height={80}
                            className="rounded-full"
                        />
                        <span className="text-center">{actor.name}</span>
                    </Link>
                ))}
            </div>
        </>
    )
}
