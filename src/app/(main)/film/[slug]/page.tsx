import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import FilmActionSection from "@/components/layout/film/film-action-section"
import FilmInfoSection from "@/components/layout/film/film-info-section"
import { sendRequest } from "@/utils/fetch.wrapper"
import { gnrQuality, gnrFilmAssetsURL } from "@/utils/utils"
import { getServerSession } from "next-auth"
import Image from "next/image"

import type { Metadata, ResolvingMetadata } from "next"
import { notFound } from "next/navigation"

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
            title: `Lỗi fetch data tại: "/src/app/(main)/film/[slug]/page.tsx".`,
        }
    }

    return {
        title: `Phim ${filmData.title} ${gnrQuality(filmData.metadata.quality)} Vietsub`,
        description: filmData.description,
    }
}

export default async function FilmPage({
    params,
    searchParams,
}: {
    params: Promise<{ slug: string }>
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const { slug } = await params
    // const filmId = getIdFromSlug(slug)
    const session = await getServerSession(authOptions)

    const header = session
        ? {
              Authorization: `Bearer ${session.accessToken}`,
          }
        : {}

    const filmData = await sendRequest<IResponse<IFilm>>({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/films/slug/${slug}`,
        method: "GET",
        headers: header,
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
        headers: header,
        nextOption: {
            next: {
                tags: ["films"],
            },
        },
    }).then((res) => res.data?.content)

    // const allTopics = await sendRequest<IResponse<IPaginate<ITopic>>>({
    //     url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/topics`,
    //     method: "GET",
    //     queryParams: {
    //         page: 0,
    //         size: 1000,
    //     },
    // }).then((res) => res.data?.content)

    if (!filmData || !relatedFilms) {
        // return `Lỗi fetch data tại: "/src/app/(main)/film/[slug]/page.tsx".`
        notFound()
    }

    return (
        <div className="mb-15">
            <div className="relative h-[570px] w-full">
                <Image
                    src={gnrFilmAssetsURL(
                        filmData.slug,
                        filmData.metadata.assets.thumbnail
                    )}
                    alt="film big thumbnail"
                    fill
                    loading="eager"
                    sizes="hihi"
                    priority
                    className="object-cover"
                />
                <div className="fade-overlay-v2"></div>
            </div>
            <div className="relative -top-10 flex before:absolute before:inset-0 before:block before:h-20 before:bg-[linear-gradient(rgb(10,10,10,.3)_40%,transparent)]">
                <div className="flex-1 rounded-[50px] bg-(--bg-color) px-15 pt-10">
                    <FilmInfoSection filmData={filmData} />
                </div>
                <div className="flex-2 rounded-[50px] bg-(--bg-color) px-8 pt-8">
                    <FilmActionSection
                        filmData={filmData}
                        relatedFilms={relatedFilms}
                    />
                </div>
            </div>
        </div>
    )
}
