"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { sendRequest } from "@/utils/fetch.wrapper"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import {
    ChangeEvent,
    Dispatch,
    FormEvent,
    FormEventHandler,
    SetStateAction,
    useEffect,
    useRef,
    useState,
} from "react"

import { useSession } from "next-auth/react"
import ActorGridItem from "@/components/shared/actor-grid-item"

interface Props {
    className?: string
    isLoading: boolean
    setIsLoading: Dispatch<SetStateAction<boolean>>
}

export default function SearchActorView({
    className,
    isLoading,
    setIsLoading,
}: Props) {
    const { data: session } = useSession()
    const router = useRouter()

    const searchParams = useSearchParams()
    const searchKeyword = searchParams.get("keyword") || ""

    const [actorsData, setActorsData] = useState<IActor[] | []>([])
    const [currentPage, setCurrentPage] = useState(1)
    const [totalPages, setTotalPages] = useState(0)
    const [isFirstLoad, setIsFirstLoad] = useState(true)
    const inputRef = useRef<HTMLInputElement | null>(null) // hiện tại làm uncontrol component nên hơi jQuery tý

    const header = session
        ? {
              Authorization: `Bearer ${session.accessToken}`,
          }
        : {}

    useEffect(() => {
        let isMounted = true // có thể dùng abortController thay thế

        setIsLoading(true)

        sendRequest<IResponse<IPaginate<IActor>>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/actors?keyword=${searchKeyword}`,
            method: "GET",
            headers: header,
            queryParams: {
                size: 18,
                page: currentPage - 1,
            },
        }).then(async (res) => {
            if (isMounted && res.data) {
                // await sleep(2000)
                setIsLoading(false)
                setActorsData(res.data.content || [])
                setTotalPages(res.data.totalPages)
                if (isFirstLoad) {
                    setIsFirstLoad(false)
                }
            }
        })

        return () => {
            isMounted = false
        }
    }, [currentPage, searchKeyword])

    const handleInputChangePage = (e: ChangeEvent<HTMLInputElement>) => {
        if (!(e.target.value === "") && +e.target.value < 1) {
            e.target.value = "1"
        }
        if (+e.target.value > totalPages) {
            e.target.value = `${totalPages}`
        }
    }

    const handleSubmitPage: FormEventHandler<HTMLFormElement> = (e) => {
        e.preventDefault()

        // lấy qua ref cũng được nma màu mè tý cho nhớ kiến thức
        const formElement = e.target as HTMLFormElement
        const inputElement = formElement.firstChild as HTMLInputElement
        if (inputElement.value === "") {
            inputElement.value = currentPage + ""
        }
        setCurrentPage(+inputElement.value)
    }

    if (isFirstLoad) {
        return (
            <div className="mt-15 grid grid-cols-[repeat(auto-fill,minmax(212.34px,1fr))] gap-x-4 gap-y-15 transition-opacity duration-500 starting:opacity-0">
                {Array.from({ length: 18 }).map((_, index) => (
                    <div
                        key={index}
                        className="group relative h-[252.324px] w-[212.34px]"
                    >
                        <Skeleton className="absolute inset-0 bg-neutral-50/20" />
                    </div>
                ))}
            </div>
        )
    }

    if (!actorsData.length) {
        return (
            <div className="mt-15">
                <p className="text-center">Không tìm thấy diễn viên :(</p>
            </div>
        )
    }

    return (
        <div className={cn(className)}>
            {/* View */}
            {isLoading ? (
                <div
                    key={0}
                    className="grid grid-cols-[repeat(auto-fill,minmax(155px,1fr))] gap-x-1 gap-y-5 transition-opacity duration-500 starting:opacity-0"
                >
                    {Array.from({ length: 18 }).map((_, index) => (
                        <div key={index} className="h-[252.324px] w-[212.34px]">
                            <Skeleton className="h-full w-full bg-neutral-50/20" />
                        </div>
                    ))}
                </div>
            ) : (
                <div
                    key={1}
                    className="grid grid-cols-[repeat(auto-fill,minmax(155px,1fr))] gap-x-1 gap-y-5 transition-opacity duration-500 starting:opacity-0"
                >
                    {actorsData.map((actor) => (
                        <ActorGridItem
                            key={actor.id}
                            className="h-[202.32px] w-[155px]"
                            actorData={actor}
                        />
                    ))}
                </div>
            )}

            {/* Pagination */}
            <div className="mx-auto mt-15 flex w-full justify-center gap-2.5">
                <Button
                    className="h-auto rounded-full bg-bg-3 p-4!"
                    disabled={currentPage === 1}
                    onClick={() => {
                        setCurrentPage((c) => c - 1)
                        if (inputRef.current) {
                            inputRef.current.value = `${currentPage - 1}`
                        }
                    }}
                >
                    <ArrowLeft />
                </Button>
                <div className="flex items-center gap-2 rounded-full bg-bg-3 px-5">
                    <span>Trang</span>
                    <form onSubmit={handleSubmitPage}>
                        <Input
                            type="number"
                            className="w-20 border-base-color focus-visible:ring-[1px]"
                            defaultValue={1}
                            onChange={handleInputChangePage}
                            min={1}
                            max={totalPages}
                            ref={inputRef}
                        />
                    </form>
                    <span>/ {totalPages}</span>
                </div>
                <Button
                    className="h-auto rounded-full bg-bg-3 p-4!"
                    disabled={currentPage === totalPages}
                    onClick={() => {
                        setCurrentPage((c) => c + 1)
                        if (inputRef.current) {
                            inputRef.current.value = `${currentPage + 1}`
                        }
                    }}
                >
                    <ArrowRight />
                </Button>
            </div>
        </div>
    )
}
