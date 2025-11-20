import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import UserContent from "@/components/layout/user/user-content"
import { sendRequest } from "@/utils/fetch.wrapper"
import { getServerSession } from "next-auth"

import type { Metadata, ResolvingMetadata } from "next"
import { redirect } from "next/navigation"

type Props = {
    params: Promise<{ slug: string }>
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export async function generateMetadata(
    { params, searchParams }: Props,
    parent: ResolvingMetadata
): Promise<Metadata> {
    // read route params
    const searchParamsObj = await searchParams

    let title: string

    switch (searchParamsObj.t) {
        case "favorite":
            title = "Yêu thích"
            break
        case "history":
            title = "Xem tiếp"
            break
        case "account":
            title = "Tài khoản"
            break
        case "subscription":
            title = "Gói đăng ký"
            break
        case "transaction":
            title = "Lịch sử giao dịch"
            break

        default:
            title = "Fix bug metadata"
            break
    }

    return {
        title: `Filmo - ${title}`,
        description: "Trang dành cho người dùng của Filmo",
    }
}

export default async function UserPage({
    params,
    searchParams,
}: {
    params: Promise<{ slug: string }>
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const session = await getServerSession(authOptions)
    const user = session?.user

    if (!session || !user) {
        redirect("/")
    }

    // favorite
    const favoritedFilms = await sendRequest<
        IResponse<IPaginate<IFilmFavorite>>
    >({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/films/favorites`,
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

    // history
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

    // current subscription
    const currentSubscription = await sendRequest<IResponse<ISubscription>>({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/subscriptions/my`,
        method: "GET",
        headers: {
            Authorization: `Bearer ${session.accessToken}`,
        },
        nextOption: {
            next: {
                tags: ["subscription"],
            },
        },
    }).then((res) => res.data)

    // transaction history
    const transactionHistory = await sendRequest<
        IResponse<IPaginate<ITransaction>>
    >({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/transactions`,
        method: "GET",
        headers: {
            Authorization: `Bearer ${session.accessToken}`,
        },
        nextOption: {
            next: {
                tags: ["subscription"],
            },
        },
        queryParams: {
            userId: user.id,
        },
    }).then((res) => res.data?.content)

    if (
        !favoritedFilms ||
        !watchedFilms ||
        !currentSubscription ||
        !transactionHistory
    ) {
        return `Lỗi fetch data tại: "/src/app/(main)/user/page.tsx".`
        // notFound()
    }

    return (
        <div className="mb-15 flex px-5">
            <UserContent
                className="mt-28 w-full"
                favoritedFilms={favoritedFilms}
                watchedFilms={watchedFilms}
                currentSubscription={currentSubscription}
                transactionHistory={transactionHistory}
            />
        </div>
    )
}
