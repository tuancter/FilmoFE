"use client"

import { useEffect, useRef, useState } from "react"
import {
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupInput,
    InputGroupText,
    InputGroupTextarea,
} from "@/components/ui/input-group"
import {
    ArrowDown,
    ArrowUp,
    ChevronLeftIcon,
    ChevronRightIcon,
    CircleX,
    Plus,
    Search,
    Settings2,
    SquarePen,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useSession } from "next-auth/react"
import { sendRequest } from "@/utils/fetch.wrapper"
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { sleep } from "@/utils/utils"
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
import DashboardTopicAddForm from "./dashboard-topic-add-form"
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination"

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import SimpleLoading from "@/components/shared/simple-loading"

interface Props {
    className?: string
}

export default function DashboardTopicContent({ className }: Props) {
    const [searchKeyword, setSearchKeyword] = useState("")
    const [searchedResult, setSearchedResult] = useState<ITopic[]>([])
    const [fullData, setFullData] = useState<IPaginate<ITopic>>()
    const [sortBy, setSortBy] = useState("createdAt")
    const [sortDirection, setSortDirection] = useState("desc")
    const [currentPage, setCurrentPage] = useState(0)

    const [isLoading, setIsLoading] = useState(false)
    const [isFirstLoad, setIsFirstLoad] = useState(true)
    const [currentEditCard, setCurrentEditCard] = useState("")
    const titleInputRef = useRef<HTMLInputElement>(null)
    const descriptionInputRef = useRef<HTMLTextAreaElement>(null)
    const [triggerRefetchData, setTriggerRefetchData] = useState(false)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [addedItems, setAddedItems] = useState<string[]>([])

    const { data: session } = useSession()
    const user = session?.user

    if (!session || !user || user.role !== "ADMIN") {
        return "Nếu thấy dòng này -> bug logic"
    }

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
        // if (!searchKeyword) {
        //     setSearchedResult([])
        //     return
        // }

        const controller = new AbortController()
        const signal = controller.signal

        const fetchData = async () => {
            setIsLoading(true)
            let totalResult = 0

            const dataPromise = sendRequest<IResponse<IPaginate<ITopic>>>({
                url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/topics`,
                method: "GET",
                headers: {
                    Authorization: `Bearer ${session.accessToken}`,
                },
                queryParams: {
                    keyword: searchKeyword,
                    page: currentPage,
                    size: 14, // cố định cho vừa khít trang
                    sortBy,
                    direction: sortDirection,
                },
                fetchOption: {
                    signal,
                },
            }).then((res) => {
                if (res.data) {
                    totalResult += res.data.totalElements
                }
                return res.data
            })

            try {
                // const filmsData = await topicsDataPromise
                // const actorsData = await actorsDataPromise
                const fullData = await dataPromise

                if (!fullData) {
                    throw new Error("Có lỗi khi lấy dữ liệu")
                }
                setFullData(fullData)
                setSearchedResult(fullData.content)
            } catch (error) {
                // bỏ qua error của abort + ép kiểu
                const err = error as Error
                if (err.name !== "AbortError") {
                    console.error(err.message)
                }
            } finally {
                setIsLoading(false)
                isFirstLoad && setIsFirstLoad(false)
            }
        }

        fetchData()

        return () => {
            controller.abort()
        }
    }, [searchKeyword, currentPage, sortBy, sortDirection, triggerRefetchData])

    const handleUpdate = async (id: string) => {
        const res = await sendRequest<IResponse<void>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/topics/${id}`,
            method: "PUT",
            headers: {
                Authorization: `Bearer ${session.accessToken}`,
            },
            body: {
                name: titleInputRef.current?.value,
                description: descriptionInputRef.current?.value,
            },
        })

        if (res.success) {
            toast.success(res.message)
            setCurrentEditCard("")
            await sleep(100) // tránh flick modal
            setTriggerRefetchData((c) => !c)
        } else {
            toast.error(res.message)
        }
    }

    const handleDelete = async (id: string) => {
        const res = await sendRequest<IResponse<void>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/topics/${id}`,
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${session.accessToken}`,
            },
        })

        if (res.success) {
            toast.success(res.message)
            setCurrentEditCard("")
            await sleep(100) // tránh flick modal
            setTriggerRefetchData((c) => !c)
        } else {
            toast.error(res.message)
        }
    }

    if (isFirstLoad) {
        return (
            <SimpleLoading className="h-[526px] transition-opacity duration-500 starting:opacity-0" />
        )
    }
    return (
        <div className={cn(className)}>
            {/* search & sort */}
            <div className="flex gap-2">
                <InputGroup className="max-w-96">
                    <InputGroupInput
                        placeholder="Tìm kiếm..."
                        value={searchKeyword}
                        onChange={(e) => setSearchKeyword(e.target.value)}
                    />
                    <InputGroupAddon>
                        <Search />
                    </InputGroupAddon>
                    {!!searchKeyword.length && (
                        <InputGroupAddon align="inline-end">
                            {searchedResult.length} kết quả
                        </InputGroupAddon>
                    )}
                </InputGroup>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="ml-auto">
                            <Settings2 /> Sắp xếp
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="bg-white text-neutral-800"
                        align="start"
                    >
                        <DropdownMenuRadioGroup
                            value={sortBy}
                            onValueChange={setSortBy}
                        >
                            <DropdownMenuRadioItem value="name">
                                Tên
                            </DropdownMenuRadioItem>
                            <DropdownMenuRadioItem value="createdAt">
                                Ngày tạo
                            </DropdownMenuRadioItem>
                            <DropdownMenuRadioItem value="updatedAt">
                                Ngày cập nhật
                            </DropdownMenuRadioItem>
                        </DropdownMenuRadioGroup>
                    </DropdownMenuContent>
                </DropdownMenu>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline">
                            {sortDirection === "asc" ? (
                                <ArrowUp />
                            ) : (
                                <ArrowDown />
                            )}{" "}
                            Thứ tự
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="bg-white text-neutral-800"
                        align="end"
                    >
                        <DropdownMenuRadioGroup
                            value={sortDirection}
                            onValueChange={setSortDirection}
                        >
                            <DropdownMenuRadioItem value="asc">
                                Tăng dần
                            </DropdownMenuRadioItem>
                            <DropdownMenuRadioItem value="desc">
                                Giảm dần
                            </DropdownMenuRadioItem>
                        </DropdownMenuRadioGroup>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {/* add & view */}
            {/* view: loading */}
            {isLoading ? (
                <SimpleLoading
                    key={0}
                    className="h-[526px] transition-opacity duration-500 starting:opacity-0"
                />
            ) : /* view: empty */
            !searchedResult.length ? (
                <div
                    key={1}
                    className="mt-3 flex h-fit transition-opacity duration-500 starting:opacity-0"
                >
                    <Card
                        className={cn(
                            "h-[166px] w-[220.797px] bg-white text-neutral-800 transition-[height] duration-300"
                        )}
                    >
                        <CardContent className="flex h-full w-full transition-opacity duration-500 starting:opacity-25">
                            <Dialog
                                open={isModalOpen}
                                onOpenChange={setIsModalOpen}
                            >
                                <DialogTrigger asChild>
                                    <Button className="m-auto h-auto cursor-pointer rounded-full bg-transparent p-4! text-neutral-700 hover:bg-transparent [&_svg]:transition-all [&_svg]:duration-500 [&_svg:not([class*='size-'])]:size-8 hover:[&_svg:not([class*='size-'])]:size-10">
                                        <Plus />
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-[425px]">
                                    <DialogHeader>
                                        <DialogTitle>
                                            Tạo chủ đề mới
                                        </DialogTitle>
                                        <DialogDescription>
                                            Tạo một chủ đề mới tại đây. Nhấn lưu
                                            để hoàn tất.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <DashboardTopicAddForm
                                        setIsModalOpen={setIsModalOpen}
                                        setAddedItems={setAddedItems}
                                        setTriggerRefetchData={
                                            setTriggerRefetchData
                                        }
                                    />
                                </DialogContent>
                            </Dialog>
                        </CardContent>
                    </Card>
                    {/* <h3 className="m-auto">Không có chủ đề :(</h3> */}
                </div>
            ) : (
                /* view: have result */
                <div
                    key={2}
                    className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] items-start gap-3.5"
                >
                    {/* add */}
                    {currentPage === 0 && (
                        <Card
                            className={cn(
                                "h-[166px] bg-white text-neutral-800 transition-[height] duration-300"
                            )}
                        >
                            <CardContent className="flex h-full w-full transition-opacity duration-500 starting:opacity-25">
                                <Dialog
                                    open={isModalOpen}
                                    onOpenChange={setIsModalOpen}
                                >
                                    <DialogTrigger asChild>
                                        <Button className="m-auto h-auto cursor-pointer rounded-full bg-transparent p-4! text-neutral-700 hover:bg-transparent [&_svg]:transition-all [&_svg]:duration-500 [&_svg:not([class*='size-'])]:size-8 hover:[&_svg:not([class*='size-'])]:size-10">
                                            <Plus />
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-[425px]">
                                        <DialogHeader>
                                            <DialogTitle>
                                                Tạo chủ đề mới
                                            </DialogTitle>
                                            <DialogDescription>
                                                Tạo một chủ đề mới tại đây. Nhấn
                                                lưu để hoàn tất.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <DashboardTopicAddForm
                                            setIsModalOpen={setIsModalOpen}
                                            setAddedItems={setAddedItems}
                                            setTriggerRefetchData={
                                                setTriggerRefetchData
                                            }
                                        />
                                    </DialogContent>
                                </Dialog>
                            </CardContent>
                        </Card>
                    )}

                    {/* view */}
                    {searchedResult.map((topic) => (
                        <Card
                            key={topic.id}
                            className={cn(
                                "h-[166px] bg-white text-neutral-800 transition-[height] duration-300",
                                currentEditCard === topic.id && "h-[220px]",
                                addedItems.includes(topic.id) && "bg-green-200"
                            )}
                        >
                            {currentEditCard !== topic.id ? (
                                // watch mode
                                <div
                                    key={1}
                                    className="transition-opacity duration-500 starting:opacity-25"
                                >
                                    <CardHeader>
                                        <CardTitle className="text-base">
                                            <h2>{topic.name}</h2>
                                        </CardTitle>
                                        <CardDescription>
                                            <h2>{topic.description}</h2>
                                        </CardDescription>
                                        <CardAction>
                                            <Button
                                                className="h-auto cursor-pointer bg-transparent py-1 pr-0! text-neutral-800 hover:bg-transparent"
                                                onClick={() =>
                                                    setCurrentEditCard(topic.id)
                                                }
                                            >
                                                <SquarePen />
                                            </Button>
                                        </CardAction>
                                    </CardHeader>
                                    <CardContent className="mt-6 *:text-neutral-600">
                                        <h3>Sửa đổi gần nhất: </h3>
                                        <p>
                                            {new Date(
                                                topic.createdAt
                                            ).toLocaleString("vi")}
                                        </p>
                                    </CardContent>
                                </div>
                            ) : (
                                // edit mode
                                <div
                                    key={2}
                                    className="transition-opacity duration-500 starting:opacity-25"
                                >
                                    <CardHeader>
                                        <CardTitle className="text-base">
                                            <Input
                                                type="text"
                                                defaultValue={topic.name}
                                                className="h-6"
                                                ref={titleInputRef}
                                            />
                                        </CardTitle>
                                        <CardDescription>
                                            <Textarea
                                                defaultValue={topic.description}
                                                className="h-6 max-w-[135.8px]"
                                                ref={descriptionInputRef}
                                            />
                                        </CardDescription>
                                        <CardAction>
                                            <Button
                                                className="h-auto cursor-pointer bg-transparent py-1 pr-0! text-neutral-800 hover:bg-transparent"
                                                onClick={() =>
                                                    setCurrentEditCard("")
                                                }
                                            >
                                                <CircleX />
                                            </Button>
                                        </CardAction>
                                    </CardHeader>
                                    <CardContent className="mt-6">
                                        <Button
                                            className="h-auto w-full cursor-pointer py-1"
                                            onClick={() =>
                                                handleUpdate(topic.id)
                                            }
                                        >
                                            Cập nhật
                                        </Button>
                                        <Button
                                            className="mt-2 h-auto w-full cursor-pointer bg-transparent py-1 text-[12px] text-red-400 hover:bg-transparent"
                                            onClick={() =>
                                                handleDelete(topic.id)
                                            }
                                        >
                                            Xóa chủ đề
                                        </Button>
                                    </CardContent>
                                </div>
                            )}
                        </Card>
                    ))}
                </div>
            )}

            {/* pagination */}
            <Pagination className="mt-6">
                <PaginationContent>
                    <PaginationItem>
                        <Button
                            variant="outline"
                            disabled={currentPage === 0}
                            onClick={() => setCurrentPage((c) => c - 1)}
                        >
                            <ChevronLeftIcon />
                            Trước
                        </Button>
                    </PaginationItem>
                    {Array.from({
                        length: fullData?.totalPages || 0,
                    }).map((_, index) => (
                        <PaginationItem key={index}>
                            <PaginationLink
                                href="#"
                                isActive={currentPage === index}
                                onClick={(e) => {
                                    // e.preventDefault()
                                    setCurrentPage(index)
                                }}
                            >
                                {index + 1}
                            </PaginationLink>
                        </PaginationItem>
                    ))}
                    <PaginationItem>
                        <Button
                            variant="outline"
                            disabled={fullData?.last}
                            onClick={() => setCurrentPage((c) => c + 1)}
                        >
                            Sau
                            <ChevronRightIcon />
                        </Button>
                    </PaginationItem>
                </PaginationContent>
            </Pagination>
        </div>
    )
}
