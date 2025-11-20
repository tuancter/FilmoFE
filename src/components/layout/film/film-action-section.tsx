"use client"

import { gnrSlugURL } from "@/utils/utils"
import {
    Facebook,
    Heart,
    Instagram,
    MessageSquareMore,
    Play,
    Send,
    TriangleAlert,
    Twitch,
    Twitter,
} from "lucide-react"
import Link from "next/link"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useSession } from "next-auth/react"
import { useRef } from "react"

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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { usePathname, useRouter } from "next/navigation"
import { toast } from "sonner"
import { sendRequest } from "@/utils/fetch.wrapper"
import { cn } from "@/lib/utils"
import FilmGridItem from "@/components/shared/film-grid-item"
import ActorGridItem from "@/components/shared/actor-grid-item"
import CommentSection from "@/components/shared/comment-section"

interface Props {
    filmData: IFilm
    relatedFilms: IFilm[]
}

export default function FilmActionSection({ filmData, relatedFilms }: Props) {
    const { data: session } = useSession()
    const pathname = usePathname()
    const router = useRouter()

    const commentFormRef = useRef<HTMLDivElement | null>(null)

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
            router.refresh()
            if (res.data) {
                toast.success("Đã thêm phim vào danh sách yêu thích")
            } else {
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
        <>
            {/* Top action section */}
            <div className="relative z-1 flex items-center gap-10">
                <Link
                    href={`/watch/${filmData.slug}`}
                    className="flex w-max items-center gap-3 rounded-full bg-[linear-gradient(39deg,rgba(254,207,89,1),rgba(255,241,204,1))] px-8 py-4 shadow-[0_0px_10px_2px_rgba(255,218,125,.3)] transition-shadow duration-400 hover:shadow-[0_0px_10px_8px_rgba(255,218,125,.3)]"
                >
                    <Play className="" fill="true" strokeWidth={0} size={20} />
                    <span className="font-bold text-primary-button-text">
                        Xem ngay
                    </span>
                </Link>
                <div
                    className="group flex cursor-pointer flex-col items-center gap-1 rounded-2xl p-2.5 transition-colors duration-300 hover:bg-[#ffffff05]"
                    onClick={handleLikeFilm}
                >
                    <Heart
                        size={18}
                        className={cn(
                            "transition-colors duration-300 group-hover:text-primary-color",
                            filmData.liked && "text-primary-color"
                        )}
                        {...(filmData.liked ? { fill: "#ffd875" } : {})}
                    />
                    <span
                        className={cn(filmData.liked && "text-primary-color")}
                    >
                        Yêu thích
                    </span>
                </div>
                <Dialog>
                    <DialogTrigger asChild>
                        <div className="group flex cursor-pointer flex-col items-center gap-1 rounded-2xl p-2.5 transition-colors duration-300 hover:bg-[#ffffff05]">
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
                                Bất kỳ ai có đường liên kết này đều có thể truy
                                cập (localhost thì không)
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
                                    onClick={() => alert("Đã chia sẻ lên X !")}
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
                <div
                    className="group flex cursor-pointer flex-col items-center gap-1 rounded-2xl p-2.5 transition-colors duration-300 hover:bg-[#ffffff05]"
                    onClick={handleCommentClick}
                >
                    <MessageSquareMore
                        size={18}
                        className="transition-colors group-hover:text-primary-color"
                    />
                    <span>Bình luận</span>
                </div>
            </div>

            {/* Tabs section */}
            <div className="mt-10 flex w-full flex-col gap-6">
                <Tabs defaultValue="suggest">
                    <TabsList className="w-full justify-start gap-10 rounded-none border-b border-b-neutral-50/20 bg-transparent px-0 pb-0 *:flex-[0] *:rounded-none *:pb-3 *:text-neutral-50/90">
                        <TabsTrigger
                            className="transition-all duration-300 data-[state=active]:border-b-primary-color data-[state=active]:bg-transparent data-[state=active]:text-primary-color"
                            value="suggest"
                        >
                            Đề xuất
                        </TabsTrigger>
                        <TabsTrigger
                            className="transition-all duration-300 data-[state=active]:border-b-primary-color data-[state=active]:bg-transparent data-[state=active]:text-primary-color"
                            value="actors"
                        >
                            Diễn viên
                        </TabsTrigger>
                    </TabsList>
                    <TabsContent value="suggest">
                        <div className="pt-10 transition-opacity duration-400 starting:opacity-0">
                            <h2 className="text-2xl font-bold">
                                Có thể bạn sẽ thích
                            </h2>
                            <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(155px,1fr))] justify-items-center gap-x-1 gap-y-8">
                                {relatedFilms.map((film) => (
                                    <FilmGridItem
                                        key={film.id}
                                        className="h-[202.32px] w-[155px]"
                                        filmData={film}
                                    />
                                ))}
                            </div>
                        </div>
                    </TabsContent>
                    <TabsContent value="actors">
                        <div className="pt-10 transition-opacity duration-400 starting:opacity-0">
                            <h2 className="text-2xl font-bold">Diễn viên</h2>
                            <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(155px,1fr))] gap-x-1 gap-y-5">
                                {filmData.actors.map((actor) => (
                                    <ActorGridItem
                                        key={actor.id}
                                        className="h-[202.32px] w-[155px]"
                                        actorData={actor}
                                    />
                                ))}
                            </div>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>

            {/* Comment section */}
            <CommentSection
                className="mt-20"
                filmId={filmData.id}
                commentFormRef={commentFormRef}
            />
        </>
    )
}
