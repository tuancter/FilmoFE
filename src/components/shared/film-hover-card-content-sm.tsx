"use client"

import { revalidateFilmsTag } from "@/app/server_function/action"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { sendRequest } from "@/utils/fetch.wrapper"
import {
    convertDuration,
    gnrAgeRestriction,
    gnrFilmAssetsURL,
} from "@/utils/utils"
import { useQueryClient } from "@tanstack/react-query"
import { Heart, Info, Play } from "lucide-react"
import { useSession } from "next-auth/react"
import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { toast } from "sonner"

interface Props {
    filmData: IFilm
}

// sm ver hơi khác 2 cái còn lại: vẫn còn likeState và ...
export default function FilmHoverCardContentSm({ filmData }: Props) {
    const { data: session } = useSession()
    const queryClient = useQueryClient()

    const [likeState, setLikeState] = useState(filmData.liked)

    const handleLikeFilm = async () => {
        if (!session) {
            toast.warning("Bạn cần đăng nhập để sử dụng tính năng này")
            return
        }

        const res = await sendRequest<IResponse<boolean>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/films/${filmData.id}/favorite`,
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
                setLikeState(true)
                toast.success("Đã thêm phim vào danh sách yêu thích")
            } else {
                setLikeState(false)
                toast.success("Đã xóa phim khỏi danh sách yêu thích")
            }
        }
    }

    return (
        <div className="max-w-[300px] overflow-hidden rounded-md">
            <div className="relative aspect-16/9 w-full">
                <Image
                    src={gnrFilmAssetsURL(
                        filmData.slug,
                        filmData.metadata.assets.thumbnail
                    )}
                    alt="film image"
                    fill
                    sizes="hihi"
                    className="object-cover"
                />
            </div>
            <div className="p-5 text-[15px]">
                <h3 className="font-bold">{filmData.title}</h3>
                <span className="text-[13px] text-primary-color/90">
                    {filmData.englishTitle}
                </span>
                <div className="mt-5 flex items-center justify-between gap-2 *:flex *:gap-1 *:rounded-md *:py-2 *:text-[15px]">
                    <Link
                        href={`/watch/${filmData.slug}`}
                        className="items-center bg-primary-color px-5 text-primary-button-text transition-[border-color] duration-300 hover:bg-primary-color-hover"
                    >
                        <Play fill="#191b24" size={18} />
                        <div>Xem ngay</div>
                    </Link>
                    <Button
                        className="cursor-pointer items-center border border-solid border-neutral-50/30 bg-transparent px-4! text-[15px] transition-[border-color] duration-300 hover:border-neutral-50/50 hover:bg-transparent hover:text-primary-color"
                        onClick={handleLikeFilm}
                        type="button"
                    >
                        <Heart
                            size={18}
                            {...(likeState
                                ? {
                                      color: "#ffd875",
                                      fill: "#ffd875",
                                  }
                                : {})}
                        />
                    </Button>
                    <Link
                        href={`/film/${filmData.slug}`}
                        className="cursor-pointer items-center border border-solid border-neutral-50/30 bg-transparent px-4 text-[15px] transition-[border-color] duration-300 hover:border-neutral-50/50 hover:bg-transparent hover:text-primary-color"
                    >
                        <Info size={18} />
                    </Link>
                </div>
                <div className="mt-5 flex gap-2 *:rounded-sm *:py-0.5 *:font-semibold">
                    <Badge className="border- border-solid border-primary-color bg-amber-900/10">
                        <span className="text-[10px] text-primary-color">
                            IMDb
                        </span>{" "}
                        {filmData.imdbRating}
                    </Badge>
                    <Badge className="bg-neutral-50 text-neutral-900">
                        {gnrAgeRestriction(filmData.ageRestriction)}
                    </Badge>
                    <Badge className="bg-neutral-700/70">
                        {new Date(filmData.releaseDate).getFullYear()}
                    </Badge>
                    <Badge className="bg-neutral-700/70">
                        {convertDuration(filmData.metadata.duration)}
                    </Badge>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 *:rounded-sm *:bg-neutral-900/50 *:py-0.5 *:hover:bg-neutral-900/70!">
                    {filmData.topics.slice(0, 4).map((topic) => (
                        <Badge key={topic.id} asChild>
                            <Link href={`/discover?topicIds=${topic.id}`}>
                                {topic.name}
                            </Link>
                        </Badge>
                    ))}
                </div>
            </div>
        </div>
    )
}
