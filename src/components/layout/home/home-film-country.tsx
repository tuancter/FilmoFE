import { sendRequest } from "@/utils/fetch.wrapper"
import HomeFilmCountryItem from "./ui/home-film-country-item"
import { cn } from "@/lib/utils"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"

interface Props {
    className?: string
}

export default async function HomeFilmCountry({ className }: Props) {
    const session = await getServerSession(authOptions)

    const header = session
        ? {
              Authorization: `Bearer ${session.accessToken}`,
          }
        : {}

    const koreanFilms = await sendRequest<IResponse<IPaginate<IFilm>>>({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/films`,
        method: "GET",
        queryParams: {
            countries: "KR",
            page: 0,
            size: 5,
        },
        headers: header,
        nextOption: {
            next: {
                tags: ["films"],
            },
        },
    }).then((res) => res.data?.content)

    const chinaFilms = await sendRequest<IResponse<IPaginate<IFilm>>>({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/films`,
        method: "GET",
        queryParams: {
            countries: "CN",
            page: 0,
            size: 5,
        },
        headers: header,
        nextOption: {
            next: {
                tags: ["films"],
            },
        },
    }).then((res) => res.data?.content)

    const usukFilms = await sendRequest<IResponse<IPaginate<IFilm>>>({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/films`,
        method: "GET",
        queryParams: {
            countries: "GB,US",
            page: 0,
            size: 5,
        },
        headers: header,
        nextOption: {
            next: {
                tags: ["films"],
            },
        },
    }).then((res) => res.data?.content)

    if (!koreanFilms || !chinaFilms || !usukFilms) {
        return `Lỗi fetch data tại: "/src/component/layout/home/home-film-country.tsx".`
    }

    return (
        <div className={cn("px-10", className)}>
            <div className="rounded-2xl bg-[linear-gradient(0deg,rgba(40,43,58,0)_20%,rgba(40,43,58,1))] p-10">
                <HomeFilmCountryItem
                    title="Phim Hàn Quốc mới"
                    titleBg="linear-gradient(235deg, rgb(255, 255, 255) 30%, rgb(103, 65, 150) 130%)"
                    countryAlphaCode="KR"
                    filmData={koreanFilms}
                />
                <HomeFilmCountryItem
                    title="Phim Trung Quốc mới"
                    titleBg="linear-gradient(235deg, rgb(255, 255, 255) 30%, rgb(247, 161, 11) 130%)"
                    filmData={chinaFilms}
                    countryAlphaCode="CN"
                    className="mt-12"
                />
                <HomeFilmCountryItem
                    title="Phim US-UK mới"
                    titleBg="linear-gradient(235deg, rgb(255, 255, 255) 30%, rgb(255, 0, 153) 130%)"
                    filmData={usukFilms}
                    countryAlphaCode="GB,US"
                    className="mt-12"
                />
            </div>
        </div>
    )
}
