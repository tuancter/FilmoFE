"use client"

import {
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupInput,
    InputGroupText,
    InputGroupTextarea,
} from "@/components/ui/input-group"
import {
    Popover,
    PopoverAnchor,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"

import { cn } from "@/lib/utils"
import { sendRequest } from "@/utils/fetch.wrapper"
import {
    convertDuration,
    gnrAgeRestriction,
    gnrAvatarURL,
    gnrFilmAssetsURL,
    gnrSlugURL,
} from "@/utils/utils"
import { Dot, Search, SearchX } from "lucide-react"
import { useSession } from "next-auth/react"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"

interface Props {
    className?: string
}

export default function HeaderSearch({ className }: Props) {
    const [isSearchOpen, setIsSearchOpen] = useState(false)
    const [searchKeyword, setSearchKeyword] = useState("")
    const [searchedFilms, setSearchedFilms] = useState<IFilm[]>([])
    const [searchedActors, setSearchedActors] = useState<IActor[]>([])

    const [totalResult, setTotalResult] = useState(0)
    const [isLoading, setIsLoading] = useState(false)
    const inputRef = useRef<HTMLInputElement>(null)

    // có cũng được không có cũng chả sao, thêm vào cho đầy đủ
    const { data: session } = useSession()
    const header = session
        ? {
              Authorization: `Bearer ${session.accessToken}`,
          }
        : {}

    // useEffect + fetch + AbortController
    useEffect(() => {
        // Nếu input rỗng không fetch
        // if (!searchKeyword) {
        //     return
        // }

        // có thể chống race condition (option)
        // const currentKeyword = searchKeyword
        // ...
        // if (currentKeyword !== searchKeyword) return

        // Không gọi API khi input rỗng.
        // Dọn dữ liệu cũ (nếu người dùng xóa hết ký tự tìm kiếm).
        if (!searchKeyword) {
            setSearchedFilms([])
            setSearchedActors([])
            setTotalResult(0)
            return
        }

        // Clear total
        setTotalResult(0)

        const controller = new AbortController()
        const signal = controller.signal

        const fetchData = async () => {
            setIsLoading(true)
            let totalResult = 0

            const filmsDataPromise = sendRequest<IResponse<IPaginate<IFilm>>>({
                url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/films`,
                method: "GET",
                headers: header,
                queryParams: {
                    page: 0,
                    size: 4,
                    keyword: searchKeyword,
                },
                fetchOption: {
                    signal,
                },
            }).then((res) => {
                if (res.data) {
                    totalResult += res.data.totalElements
                }
                return res.data?.content
            })

            const actorsDataPromise = sendRequest<IResponse<IPaginate<IActor>>>(
                {
                    url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/actors`,
                    method: "GET",
                    headers: header,
                    queryParams: {
                        page: 0,
                        size: 3,
                        keyword: searchKeyword,
                    },
                    fetchOption: {
                        signal,
                    },
                }
            ).then((res) => {
                if (res.data) {
                    totalResult += res.data.totalElements
                }
                return res.data?.content
            })

            try {
                // const filmsData = await filmsDataPromise
                // const actorsData = await actorsDataPromise
                const [filmsData, actorsData] = await Promise.all([
                    filmsDataPromise,
                    actorsDataPromise,
                ])

                if (!filmsData || !actorsData) {
                    throw new Error("Có lỗi khi lấy dữ liệu")
                }

                setSearchedFilms(filmsData)
                setSearchedActors(actorsData)
                setTotalResult(totalResult)
            } catch (error) {
                // bỏ qua error của abort + ép kiểu
                const err = error as Error
                if (err.name !== "AbortError") {
                    console.error(err.message)
                }
            } finally {
                setIsLoading(false)
            }
        }

        fetchData()

        return () => {
            controller.abort()
        }
    }, [searchKeyword])

    // open || close result panel
    if (
        searchKeyword &&
        !isSearchOpen &&
        document.activeElement === inputRef.current
    ) {
        setIsSearchOpen(true)
    }

    if (
        !searchKeyword &&
        isSearchOpen &&
        document.activeElement === inputRef.current
    ) {
        setIsSearchOpen(false)
    }

    useEffect(() => {
        const handleBlur = () => {
            setIsSearchOpen(false)
        }

        inputRef.current?.addEventListener("blur", handleBlur)

        return () => inputRef.current?.removeEventListener("blur", handleBlur)
    }, [])

    return (
        <div className={cn(className)}>
            <InputGroup className="border-none bg-white/8 *:text-inherit has-[[data-slot=input-group-control]:focus-visible]:ring-[1px]">
                <InputGroupInput
                    className="placeholder:text-inherit"
                    placeholder="Tìm kiếm phim, diễn viên..."
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    ref={inputRef}
                />
                <InputGroupAddon>
                    <Search />
                </InputGroupAddon>
                {totalResult ? (
                    <InputGroupAddon
                        align="inline-end"
                        className="text-neutral-50/70! transition-opacity duration-300 starting:opacity-0"
                    >
                        {totalResult} kết quả
                    </InputGroupAddon>
                ) : null}
            </InputGroup>
            <Popover
                open={isSearchOpen}
                onOpenChange={() => setIsSearchOpen((c) => !c)}
            >
                <PopoverTrigger className="hidden">Open</PopoverTrigger>
                <PopoverAnchor />
                <PopoverContent
                    align="start"
                    className={cn(
                        "w-[450px] overflow-hidden border-none bg-[#0f111ae2] p-6 backdrop-blur-[20px] transition-[height] duration-300",
                        (searchedFilms.length || searchedActors.length) &&
                            "h-max",
                        !searchedFilms.length &&
                            !searchedActors.length &&
                            "h-[165px]"
                    )}
                    onOpenAutoFocus={(e) => e.preventDefault()}
                >
                    {/* Phim */}
                    <div>
                        <p className="text-[13px] text-base-color">
                            Danh sách phim
                        </p>
                        <div className="mt-3">
                            {!searchedFilms.length ? (
                                <div className="flex items-center justify-center gap-2">
                                    <SearchX size={15} />
                                    Không tìm thấy phim
                                </div>
                            ) : (
                                <div>
                                    {searchedFilms?.map((film) => (
                                        <Link
                                            href={`/film/${film.slug}`}
                                            key={film.id}
                                            className="flex gap-x-5 rounded-sm p-2 hover:bg-white/5"
                                            onClick={(e) =>
                                                setSearchKeyword("")
                                            }
                                        >
                                            <div className="relative h-[67.5px] w-[50px]">
                                                <Image
                                                    src={gnrFilmAssetsURL(
                                                        film.slug,
                                                        film.metadata.assets
                                                            .poster
                                                    )}
                                                    alt="film poster"
                                                    fill
                                                    sizes="hihi"
                                                    priority
                                                    className="rounded-[2px] object-cover"
                                                />
                                            </div>
                                            <div>
                                                <p>{film.title}</p>
                                                <p className="mt-1 text-[12px] text-base-color">
                                                    {film.englishTitle}
                                                </p>
                                                <div className="mt-0.5 flex items-center text-[12px] text-base-color">
                                                    <span>
                                                        {gnrAgeRestriction(
                                                            film.ageRestriction
                                                        )}
                                                    </span>
                                                    <Dot className="text-[#666]" />
                                                    <span>
                                                        {convertDuration(
                                                            film.metadata
                                                                .duration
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
                            )}
                        </div>
                    </div>

                    {/* Diễn viên */}
                    <div className="mt-3">
                        <p className="text-[13px] text-base-color">
                            Danh sách diễn viên
                        </p>
                        <div className="mt-3">
                            {!searchedActors.length ? (
                                <div className="flex items-center justify-center gap-2">
                                    <SearchX size={15} />
                                    Không tìm thấy diễn viên
                                </div>
                            ) : (
                                <div>
                                    {searchedActors?.map((actor) => (
                                        <Link
                                            href={`/actor/${gnrSlugURL(actor.name, actor.id)}`}
                                            key={actor.id}
                                            className="flex gap-x-5 rounded-sm p-2 hover:bg-white/5"
                                            onClick={(e) =>
                                                setSearchKeyword("")
                                            }
                                        >
                                            <div className="relative aspect-square w-[50px]">
                                                <Image
                                                    src={gnrAvatarURL(
                                                        actor.avatarURL
                                                    )}
                                                    alt="actor avatar"
                                                    fill
                                                    sizes="hihi"
                                                    priority
                                                    className="rounded-full"
                                                />
                                            </div>
                                            <div className="flex">
                                                <p className="m-auto">
                                                    {actor.name}
                                                </p>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Show more */}
                    {totalResult > 4 && (
                        <Link
                            href={`/search?keyword=${searchKeyword}`}
                            className="mt-3 block w-full rounded-sm py-3 text-center text-primary-color hover:bg-white/5"
                        >
                            Xem tất cả
                        </Link>
                    )}
                </PopoverContent>
            </Popover>
        </div>
    )
}
