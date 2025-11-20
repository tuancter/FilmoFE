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
import { convertCurrency } from "@/utils/utils"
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
import DashboardSubscriptionAddForm from "./dashboard-subscription-add-form"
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
import {
    IconCircleCheckFilled,
    IconOctagonMinusFilled,
} from "@tabler/icons-react"
import DashboardSubscriptionUpdateForm from "./dashboard-subscription-update-form"

interface Props {
    className?: string
}

export default function DashboardSubscriptionContent({ className }: Props) {
    const [searchKeyword, setSearchKeyword] = useState("")
    const [searchedResult, setSearchedResult] = useState<ISubscriptionPlan[]>(
        []
    )
    const [fullData, setFullData] = useState<IPaginate<ISubscriptionPlan>>()
    const [sortBy, setSortBy] = useState("createdAt")
    const [sortDirection, setSortDirection] = useState("desc")
    const [currentPage, setCurrentPage] = useState(0)

    const [isLoading, setIsLoading] = useState(false)
    const [isFirstLoad, setIsFirstLoad] = useState(true)
    const titleInputRef = useRef<HTMLInputElement>(null)
    const descriptionInputRef = useRef<HTMLTextAreaElement>(null)
    const [triggerRefetchData, setTriggerRefetchData] = useState(false)
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false)
    const [addedItems, setAddedItems] = useState<number[]>([])
    const [updateItem, setUpdateItem] = useState<ISubscriptionPlan | null>(null)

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

            const dataPromise = sendRequest<
                IResponse<IPaginate<ISubscriptionPlan>>
            >({
                url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/subscriptions/plans`,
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
                            <DropdownMenuRadioItem value="code">
                                Mã gói
                            </DropdownMenuRadioItem>
                            <DropdownMenuRadioItem value="pricePerMonth">
                                Giá tháng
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
                    className="flex h-30 transition-opacity duration-500 starting:opacity-0"
                >
                    <h3 className="m-auto">Không tìm thấy kết quả :(</h3>
                </div>
            ) : (
                /* view: have result */
                <div
                    key={2}
                    className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-3.5"
                >
                    {/* add */}
                    {currentPage === 0 && (
                        <Card className={cn("bg-white text-neutral-800")}>
                            <CardContent className="flex h-full w-full transition-opacity duration-500 starting:opacity-25">
                                <Dialog
                                    open={isCreateModalOpen}
                                    onOpenChange={setIsCreateModalOpen}
                                >
                                    <DialogTrigger asChild>
                                        <Button className="m-auto h-auto cursor-pointer rounded-full bg-transparent p-4! text-neutral-700 hover:bg-transparent [&_svg]:transition-all [&_svg]:duration-500 [&_svg:not([class*='size-'])]:size-8 hover:[&_svg:not([class*='size-'])]:size-10">
                                            <Plus />
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent className="max-h-[545px] overflow-y-auto border-none sm:max-w-[425px] [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:bg-neutral-500">
                                        <DialogHeader>
                                            <DialogTitle>
                                                Tạo gói đăng ký mới
                                            </DialogTitle>
                                            <DialogDescription>
                                                Tạo một gói đăng ký mới tại đây.
                                                Nhấn lưu để hoàn tất.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <DashboardSubscriptionAddForm
                                            setIsCreateModalOpen={
                                                setIsCreateModalOpen
                                            }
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
                    {searchedResult.map((subscription) => (
                        <Card
                            key={subscription.id}
                            className={cn(
                                "bg-white text-neutral-800",
                                addedItems.includes(subscription.id) &&
                                    "bg-green-200"
                            )}
                        >
                            <div className="transition-opacity duration-500 starting:opacity-25">
                                <CardHeader>
                                    <CardTitle className="text-base">
                                        <h2>{subscription.name}</h2>
                                    </CardTitle>
                                    <CardDescription>
                                        <h2>{subscription.description}</h2>
                                    </CardDescription>
                                    <CardAction>
                                        <Button
                                            className="h-auto cursor-pointer bg-transparent py-1 pr-0! text-neutral-800 hover:bg-transparent"
                                            onClick={() => {
                                                setUpdateItem(subscription)
                                                setIsUpdateModalOpen(true)
                                            }}
                                        >
                                            <SquarePen />
                                        </Button>
                                    </CardAction>
                                </CardHeader>
                                <CardContent className="mt-6">
                                    <table className="w-full [&_:is(td)]:text-right [&_:is(th)]:text-left [&_:is(th)]:font-semibold">
                                        <tbody>
                                            <tr>
                                                <th>Mã gói</th>
                                                <td>{subscription.code}</td>
                                            </tr>
                                            <tr>
                                                <th>Giá tháng</th>
                                                <td>
                                                    {convertCurrency(
                                                        subscription.pricePerMonth
                                                    )}
                                                </td>
                                            </tr>
                                            <tr>
                                                <th>Chất lượng tối đa</th>
                                                <td>
                                                    {subscription.maxQualityP}p
                                                </td>
                                            </tr>
                                            <tr>
                                                <th>Xem phim trả phí ?</th>
                                                <td>
                                                    {subscription.allowVip ? (
                                                        <IconCircleCheckFilled className="inline-block size-3.5 text-green-400" />
                                                    ) : (
                                                        <IconOctagonMinusFilled className="inline-block size-3.5 text-red-400" />
                                                    )}
                                                </td>
                                            </tr>
                                            <tr>
                                                <th>Dùng thử ?</th>
                                                <td>
                                                    {subscription.trial ? (
                                                        <IconCircleCheckFilled className="inline-block size-3.5 text-green-400" />
                                                    ) : (
                                                        <IconOctagonMinusFilled className="inline-block size-3.5 text-red-400" />
                                                    )}
                                                </td>
                                            </tr>
                                            <tr>
                                                <th>Gói mặc định ?</th>
                                                <td>
                                                    {subscription.defaultPlan ? (
                                                        <IconCircleCheckFilled className="inline-block size-3.5 text-green-400" />
                                                    ) : (
                                                        <IconOctagonMinusFilled className="inline-block size-3.5 text-red-400" />
                                                    )}
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </CardContent>
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            {/* shared update modal */}
            <Dialog
                open={isUpdateModalOpen}
                onOpenChange={setIsUpdateModalOpen}
            >
                <DialogTrigger asChild></DialogTrigger>
                <DialogContent className="max-h-[545px] overflow-y-auto border-none sm:max-w-[425px] [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:bg-neutral-500">
                    <DialogHeader>
                        <DialogTitle>Sửa thông tin gói đăng ký</DialogTitle>
                        <DialogDescription>
                            Sửa thông tin gói tại đây. Nhấn cập nhật để hoàn
                            tất.
                        </DialogDescription>
                    </DialogHeader>
                    <DashboardSubscriptionUpdateForm
                        subscriptionData={updateItem!} // chú ý chỗ này k lại undefined, nma hiện tại ổn
                        setIsUpdateModalOpen={setIsUpdateModalOpen}
                        setTriggerRefetchData={setTriggerRefetchData}
                    />
                </DialogContent>
            </Dialog>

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
