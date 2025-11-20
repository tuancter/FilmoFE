import ActorDetailActionSection from "@/components/layout/actor/actor-detail-action-section"
import ActorDetailInfoSection from "@/components/layout/actor/actor-detail-info-section"
import { sendRequest } from "@/utils/fetch.wrapper"
import { getIdFromSlug } from "@/utils/utils"
import { notFound } from "next/navigation"
import type { Metadata, ResolvingMetadata } from "next"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"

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
    const actorId = getIdFromSlug(slug)

    // fetch data
    const actorData = await sendRequest<IResponse<IActor>>({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/actors/${actorId}`,
        method: "GET",
    }).then((res) => res.data)

    if (!actorData) {
        return {
            title: `Lỗi fetch data tại: "/src/app/(main)/actor/[slug]/page.tsx".`,
        }
    }

    return {
        title: `Diễn viên ${actorData.name}`,
        description: actorData.bio,
    }
}

export default async function ActorDetailPage({
    params,
    searchParams,
}: {
    params: Promise<{ slug: string }>
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const session = await getServerSession(authOptions)
    const { slug } = await params
    const actorId = getIdFromSlug(slug)

    const actorData = await sendRequest<IResponse<IActor>>({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/actors/${actorId}`,
        method: "GET",
    }).then((res) => res.data)

    const header = session
        ? {
              Authorization: `Bearer ${session.accessToken}`,
          }
        : {}

    const joinedFilms = await sendRequest<IResponse<IPaginate<IFilm>>>({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/films`,
        method: "GET",
        headers: header,
        nextOption: {
            next: {
                tags: ["films"],
            },
        },
        queryParams: {
            page: 0,
            size: 10000, // get all
            actorId: actorId,
            sortBy: "releaseDate",
            direction: "desc",
        },
    }).then((res) => res.data?.content)

    if (!actorData || !joinedFilms) {
        // return `Lỗi fetch data tại: "/src/app/(main)/film/[slug]/page.tsx".`
        notFound()
    }

    return (
        // hẹ hẹ tip trick
        <div className="mb-15 border border-transparent">
            <h1 className="mt-20 flex gap-10">
                <div className="flex-1 p-4">
                    <ActorDetailInfoSection actorData={actorData} />
                </div>
                <div className="mr-3 flex-3 border-b border-l border-base-color/20 pr-4 pl-8">
                    <ActorDetailActionSection joinedFilms={joinedFilms} />
                </div>
            </h1>
        </div>
    )
}
