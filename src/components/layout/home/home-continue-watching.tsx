import FilmGridItem from "@/components/shared/film-grid-item"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import WatchMore from "../../shared/watch-more"
import { sendRequest } from "@/utils/fetch.wrapper"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"

interface Props {
    className?: string
}

export default async function HomeContinueWatching({ className }: Props) {
    const session = await getServerSession(authOptions)

    if (!session) {
        return "Nếu nhìn thấy mesage này -> bug logic"
    }

    const watchedFilms = await sendRequest<IResponse<IPaginate<IFilmWatched>>>({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/films/history`,
        method: "GET",
        headers: {
            Authorization: `Bearer ${session.accessToken}`,
        },
        nextOption: {
            next: {
                tags: ["films"],
            },
        },
    }).then((res) => res.data?.content)

    if (!watchedFilms) {
        return `Lỗi fetch data`
    }

    return (
        <div
            className={cn(
                "px-10 transition-opacity duration-500 starting:opacity-0",
                className
            )}
        >
            <div className="flex items-center gap-5">
                <h2 className="text-2xl font-bold">Xem tiếp của bạn</h2>
                <WatchMore href="/user?t=history" />
            </div>
            <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(162.32px,1fr))] justify-items-center gap-x-1 gap-y-8">
                {watchedFilms.map((watchedFilm) => (
                    <div key={watchedFilm.film.id} className="relative">
                        <FilmGridItem
                            className="h-[202.32px] w-[155px]"
                            filmData={watchedFilm.film}
                        />
                        <div className="absolute top-[202.32px] w-full">
                            <Progress
                                value={watchedFilm.watchedPercent}
                                className="h-1 rounded-sm bg-neutral-600 *:data-[slot=progress-indicator]:bg-green-600"
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
