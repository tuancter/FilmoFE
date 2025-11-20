"use client"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { sendRequest } from "@/utils/fetch.wrapper"
import {
    convertDuration,
    gnrAgeRestriction,
    gnrAvatarURL,
    gnrFilmAssetsURL,
    gnrSlugURL,
} from "@/utils/utils"
import {
    ChevronRight,
    Dot,
    Facebook,
    Heart,
    Instagram,
    MessageSquareMore,
    Send,
    Twitch,
    Twitter,
} from "lucide-react"
import { useSession } from "next-auth/react"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useRef, useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import CommentSection from "@/components/shared/comment-section"

interface Props {
    className?: string
    filmData: IFilm
    relatedFilms: IFilm[]
}

export default function WatchInfo({
    className,
    filmData,
    relatedFilms,
}: Props) {
    const { data: session } = useSession()
    const pathname = usePathname()
    const router = useRouter()

    const commentFormRef = useRef<HTMLDivElement | null>(null)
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
            // revalidateFilmsTag()
            if (res.data) {
                setLikeState(true)
                toast.success("Đã thêm phim vào danh sách yêu thích")
            } else {
                setLikeState(false)
                toast.success("Đã xóa phim khỏi danh sách yêu thích")
            }
        }
    }

    const handleCommentClick = () => {
        if (commentFormRef) {
            commentFormRef.current?.scrollIntoView({ block: "center" })
        }
    }

    // lọc phim hiện tại đi
    relatedFilms = relatedFilms.filter((item) => item.id !== filmData.id)

    return (
        <div className={cn(className, "flex *:pt-10")}>
            {/* Left section */}
            <section className="flex-1 border-r border-neutral-50/10 pr-7 pl-3">
                {/* Info section */}
                <div className="flex border-b border-neutral-50/10 pb-10">
                    <div className="relative h-[150px] w-[100px] shrink-0">
                        <Image
                            src={gnrFilmAssetsURL(
                                filmData.slug,
                                filmData.metadata.assets.poster
                            )}
                            alt="film poster"
                            fill
                            sizes="hihi"
                            priority
                            className="rounded-md object-cover"
                        />
                    </div>
                    <div className="ml-5">
                        <h3 className="text-xl font-semibold">
                            {filmData.title}
                        </h3>
                        <p className="mt-3 text-primary-color/90">
                            {filmData.englishTitle}
                        </p>
                        <div className="mt-6 flex gap-2 *:rounded-sm *:py-0.5 *:font-semibold">
                            <Badge className="border- border-solid border-primary-color bg-amber-900/10">
                                <span className="text-[10px] text-primary-color">
                                    IMDb
                                </span>{" "}
                                {filmData.imdbRating}
                            </Badge>
                            <Badge className="bg-neutral-50 text-neutral-900">
                                {gnrAgeRestriction(filmData.ageRestriction)}
                            </Badge>
                            <Badge className="border border-neutral-50/60 bg-[#ffffff10]">
                                {new Date(filmData.releaseDate).getFullYear()}
                            </Badge>
                            <Badge className="border border-neutral-50/60 bg-[#ffffff10]">
                                {convertDuration(filmData.metadata.duration)}
                            </Badge>
                        </div>
                        <div className="mt-3 flex gap-2 *:rounded-sm *:bg-[#ffffff10] *:py-0.5 *:hover:bg-neutral-900/70!">
                            {filmData.topics.slice(0, 4).map((topic) => (
                                <Badge key={topic.id} asChild>
                                    <Link
                                        href={`/discover?topicIds=${topic.id}`}
                                    >
                                        {topic.name}
                                    </Link>
                                </Badge>
                            ))}
                        </div>
                    </div>
                    <div className="ml-15">
                        <p className="line-clamp-4 [display:-webkit-box] overflow-hidden [text-overflow:ellipsis] text-base-color [-webkit-box-orient:vertical]">
                            {filmData.description}
                        </p>
                        <Link
                            href={`/film/${filmData.slug}`}
                            className="mt-8 flex items-center text-primary-color"
                        >
                            <span>Thông tin phim</span>
                            <ChevronRight size={15} />
                        </Link>
                    </div>
                </div>

                {/* Comment session */}
                <CommentSection
                    className="mt-10"
                    filmId={filmData.id}
                    commentFormRef={commentFormRef}
                />
            </section>

            {/* Right section */}
            <section className="w-full max-w-[440px] px-5">
                {/* Action session */}
                <div className="flex justify-around border-b border-neutral-50/10 pb-10">
                    <div
                        className="group flex cursor-pointer flex-col items-center gap-1 rounded-2xl p-3 transition-colors duration-300 hover:bg-[#ffffff05]"
                        onClick={handleLikeFilm}
                    >
                        <Heart
                            size={18}
                            className={cn(
                                "transition-colors duration-300 group-hover:text-primary-color",
                                likeState && "text-primary-color"
                            )}
                            {...(likeState ? { fill: "#ffd875" } : {})}
                        />
                        <span className={cn(likeState && "text-primary-color")}>
                            Yêu thích
                        </span>
                    </div>
                    <Separator
                        orientation="vertical"
                        className="h-[63px]! bg-neutral-50/10"
                    />
                    <Dialog>
                        <DialogTrigger asChild>
                            <div className="group flex cursor-pointer flex-col items-center gap-1 rounded-2xl p-3 transition-colors duration-300 hover:bg-[#ffffff05]">
                                <Send
                                    size={18}
                                    className="transition-colors duration-300 group-hover:text-primary-color"
                                />
                                <span>Chia sẻ</span>
                            </div>
                        </DialogTrigger>
                        <DialogContent className="border-none bg-bg-2 text-neutral-50/90 sm:max-w-md">
                            <DialogHeader>
                                <DialogTitle>Chia sẻ link</DialogTitle>
                                <DialogDescription>
                                    Bất kỳ ai có đường liên kết này đều có thể
                                    truy cập (localhost thì không)
                                </DialogDescription>
                            </DialogHeader>
                            <div className="flex items-center gap-2">
                                <div className="grid flex-1 gap-2">
                                    <Label htmlFor="link" className="sr-only">
                                        Link
                                    </Label>
                                    <Input
                                        className="border-neutral-50/20 selection:bg-primary-color selection:text-primary-button-text"
                                        id="link"
                                        defaultValue={`${process.env.NEXT_PUBLIC_FRONTEND_URL}${pathname}`}
                                        readOnly
                                    />
                                </div>
                            </div>
                            <DialogFooter className="flex-col!">
                                <p>Hoặc chia sẻ với:</p>
                                <div className="flex gap-3 *:rounded-full *:bg-[#fff1]">
                                    <Button
                                        className="h-auto cursor-pointer p-3!"
                                        onClick={() =>
                                            alert("Đã chia sẻ lên Facebook!")
                                        }
                                    >
                                        <Facebook size={18} />
                                    </Button>
                                    <Button
                                        className="h-auto cursor-pointer p-3!"
                                        onClick={() =>
                                            alert("Đã chia sẻ lên Instagram !")
                                        }
                                    >
                                        <Instagram size={18} />
                                    </Button>
                                    <Button
                                        className="h-auto cursor-pointer p-3!"
                                        onClick={() =>
                                            alert("Đã chia sẻ lên X !")
                                        }
                                    >
                                        <Twitter size={18} />
                                    </Button>
                                    <Button
                                        className="h-auto cursor-pointer p-3!"
                                        onClick={() =>
                                            alert("Đã chia sẻ lên Twitch !")
                                        }
                                    >
                                        <Twitch size={18} />
                                    </Button>
                                </div>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                    <Separator
                        orientation="vertical"
                        className="h-[63px]! bg-neutral-50/10"
                    />
                    <div
                        className="group flex cursor-pointer flex-col items-center gap-1 rounded-2xl p-3 transition-colors duration-300 hover:bg-[#ffffff05]"
                        onClick={handleCommentClick}
                    >
                        <MessageSquareMore
                            size={18}
                            className="transition-colors group-hover:text-primary-color"
                        />
                        <span>Bình luận</span>
                    </div>
                </div>

                {/* Actor section */}
                <div className="mt-10 border-b border-neutral-50/10 pb-12">
                    <p className="text-[22.4px] font-semibold text-neutral-50">
                        Diễn viên
                    </p>
                    <div className="mt-4 grid max-w-[360px] grid-cols-3 gap-x-6 gap-y-8">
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
                                <span className="text-center">
                                    {actor.name}
                                </span>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Related film section */}
                <div className="mt-10 border-b border-neutral-50/10 pb-12">
                    <p className="text-[22.4px] font-semibold text-neutral-50">
                        Đề xuất cho bạn
                    </p>
                    <div className="mt-5 flex flex-col gap-5">
                        {relatedFilms.map((film) => (
                            <Link
                                href={`/film/${film.slug}`}
                                key={film.id}
                                className="flex items-center gap-x-5 rounded-sm bg-white/2"
                            >
                                <div className="relative h-[120px] w-[80px]">
                                    <Image
                                        src={gnrFilmAssetsURL(
                                            film.slug,
                                            film.metadata.assets.poster
                                        )}
                                        alt="film poster"
                                        fill
                                        sizes="hihi"
                                        priority
                                        className="rounded-sm object-cover"
                                    />
                                </div>
                                <div className="">
                                    <p className="text-white">{film.title}</p>
                                    <p className="mt-1 text-[12px] text-base-color">
                                        {film.englishTitle}
                                    </p>
                                    <div className="mt-1 flex items-center text-[12px] text-base-color">
                                        <span>
                                            {gnrAgeRestriction(
                                                film.ageRestriction
                                            )}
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
                                            {new Date(
                                                film.releaseDate
                                            ).getMonth() + 1}
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    )
}
