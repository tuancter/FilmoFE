import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import WatchInfo from "@/components/layout/watch/watch-info"
import WatchNotContentReady from "@/components/layout/watch/watch-not-content-ready"
import WatchNotSignin from "@/components/layout/watch/watch-not-signin"
import WatchNotSubscriber from "@/components/layout/watch/watch-not-subsciber"
import WatchPlayer from "@/components/layout/watch/watch-player"
import { sendRequest } from "@/utils/fetch.wrapper"
import { gnrQuality } from "@/utils/utils"
import { ChevronLeft } from "lucide-react"
import { Metadata, ResolvingMetadata } from "next"
import { getServerSession } from "next-auth"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { toast } from "sonner"

type Props = {
    params: Promise<{ slug: string }>
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export async function generateMetadata(
    { params, searchParams }: Props,
    parent: ResolvingMetadata
): Promise<Metadata> {
    // read route params
    const { slug } = await params
    // const filmId = getIdFromSlug(slug)

    // fetch data
    const filmData = await sendRequest<IResponse<IFilm>>({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/films/slug/${slug}`,
        method: "GET",
        nextOption: {
            next: {
                tags: ["film"],
            },
        },
    }).then((res) => res.data)

    if (!filmData) {
        return {
            title: `Lỗi fetch data tại: "/src/app/(main)/watch/[slug]/page.tsx".`,
        }
    }

    return {
        title: `Xem phim ${filmData.title} ${gnrQuality(filmData.metadata.quality)} Vietsub`,
        description: filmData.description,
    }
}

export default async function WatchPage({
    params,
    searchParams,
}: {
    params: Promise<{ slug: string }>
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const { slug } = await params
    // const filmId = getIdFromSlug(slug)
    const session = await getServerSession(authOptions)

    if (!session) {
        return <WatchNotSignin />
    }

    const filmData = await sendRequest<IResponse<IFilm>>({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/films/slug/${slug}`,
        method: "GET",
        headers: {
            Authorization: `Bearer ${session.accessToken}`,
        },
        nextOption: {
            next: {
                tags: ["film"],
            },
        },
    }).then((res) => res.data)

    // cùng chủ đề ( đầu tiên ) và có nhiều lượt xem
    const relatedFilms = await sendRequest<IResponse<IPaginate<IFilm>>>({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/films`,
        method: "GET",
        queryParams: {
            page: 0,
            size: 10,
            topicIds: filmData?.topics[0].id,
            sortBy: "viewCount",
            direction: "desc",
        },
        headers: {
            Authorization: `Bearer ${session.accessToken}`,
        },
        nextOption: {
            next: {
                tags: ["films"],
            },
        },
    }).then((res) => res.data?.content)

    const currentProgress = await sendRequest<IResponse<IFilmProgress>>({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/films/${filmData?.id}/progress`,
        method: "GET",
        headers: {
            Authorization: `Bearer ${session.accessToken}`,
        },
    }).then((res) => res.data)

    if (!filmData || !relatedFilms || !currentProgress) {
        // return `Lỗi fetch data tại: "/src/app/(main)/film/[slug]/page.tsx".`
        notFound()
    }

    if (!filmData.metadata.assets.video) {
        return <WatchNotContentReady type="film-not-uploaded" />
    }

    if (
        !filmData.metadata.hlsGenerated ||
        !filmData.metadata.previewGenerated
    ) {
        return <WatchNotContentReady type="film-processing" />
    }

    if (session.user.currentPlan === "FREE" && filmData?.vip) {
        return <WatchNotSubscriber />
    }

    return (
        <div className="mb-15 border border-transparent px-5 transition-opacity duration-500 starting:opacity-0">
            {/* Previous (film detail page) */}
            <div className="mt-25 ml-8 flex items-center gap-3">
                <Link
                    href={`/film/${filmData.slug}`}
                    className="rounded-full border border-solid border-neutral-50/50 p-1.5"
                >
                    <ChevronLeft size={16} />
                </Link>
                <span className="text-xl font-semibold">
                    Xem phim {filmData.title}
                </span>
            </div>

            {/* Player */}
            <WatchPlayer
                className="mt-5 aspect-video w-full overflow-hidden rounded-sm"
                filmData={filmData}
                currentProgress={currentProgress}
            />

            {/* Info && action */}
            <WatchInfo
                className=""
                filmData={filmData}
                relatedFilms={relatedFilms}
            />
        </div>
    )
}
