"use client"

import ActorGridItem from "@/components/shared/actor-grid-item"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { sendRequest } from "@/utils/fetch.wrapper"
import { ArrowLeft, ArrowRight, LoaderCircle } from "lucide-react"
import {
    ChangeEvent,
    FormEvent,
    FormEventHandler,
    useEffect,
    useRef,
    useState,
} from "react"

interface Props {
    className?: string
}

export default function ActorView({ className }: Props) {
    const [actorsData, setActorsData] = useState<IActor[] | []>([])
    const [currentPage, setCurrentPage] = useState(1)
    const [totalPages, setTotalPages] = useState(0)
    const [isLoading, setIsLoading] = useState(true)
    const [isFirstLoad, setIsFirstLoad] = useState(true)
    const inputRef = useRef<HTMLInputElement | null>(null) // hiện tại làm uncontrol element nên hơi jQuery tý

    useEffect(() => {
        let isMounted = true // có thể dùng abortController thay thế

        setIsLoading(true)

        sendRequest<IResponse<IPaginate<IActor>>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/actors`,
            method: "GET",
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
    }, [currentPage])

    const handleChangePage = (e: ChangeEvent<HTMLInputElement>) => {
        if (!(e.target.value === "") && +e.target.value < 1) {
            e.target.value = "1"
        }
        if (+e.target.value > totalPages) {
            e.target.value = `${totalPages}`
        }
    }

    const handleSubmitPage: FormEventHandler<HTMLFormElement> = (e) => {
        e.preventDefault()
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
                <p className="text-center">Hiện chưa có diễn viên nào</p>
            </div>
        )
    }

    return (
        <div className={cn(className)}>
            {/* View */}
            {isLoading ? (
                <div
                    key={0}
                    className="grid grid-cols-[repeat(auto-fill,minmax(212.34px,1fr))] gap-x-4 gap-y-15 transition-opacity duration-500 starting:opacity-0"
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
                    className="grid grid-cols-[repeat(auto-fill,minmax(212.34px,1fr))] gap-x-4 gap-y-15 transition-opacity duration-500 starting:opacity-0"
                >
                    {actorsData.map((actor) => (
                        <ActorGridItem
                            key={actor.id}
                            actorData={actor}
                            className="h-[252.324px] w-[212.34px]"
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
                            onChange={handleChangePage}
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
