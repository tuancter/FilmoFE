"use client"

import { cn } from "@/lib/utils"
import { sendRequest } from "@/utils/fetch.wrapper"
import { useSession } from "next-auth/react"
import { Dispatch, SetStateAction, useEffect, useState } from "react"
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
import { Badge } from "@/components/ui/badge"
import { CircleX, Plus, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group"
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import Image from "next/image"
import { gnrAvatarURL, gnrCountryVietName, gnrSex } from "@/utils/utils"
import { Avatar } from "@radix-ui/react-avatar"
import { AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface Props {
    className?: string
    actorIds?: IActor[]
    setActorIds: Dispatch<SetStateAction<string[]>>
}

export default function DashboardFilmActorSelect({
    className,
    actorIds,
    setActorIds,
}: Props) {
    const { data: session } = useSession()
    const [searchKeyword, setSearchKeyword] = useState("")
    const [searchedData, setSearchedData] = useState<IActor[]>([])
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [selectedItems, setSelectedItems] = useState<IActor[]>(actorIds || [])
    const [tmpSelectedItems, setTmpSelectedItems] =
        useState<IActor[]>(selectedItems)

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
            setSearchedData([])
            return
        }

        // Clear total
        // setTotalResult(0)

        const controller = new AbortController()
        const signal = controller.signal

        const fetchData = async () => {
            const actorsData = await sendRequest<IResponse<IPaginate<IActor>>>({
                url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/actors`,
                method: "GET",
                headers: {
                    Authorization: `Bearer ${session!.accessToken}`,
                },
                queryParams: {
                    page: 0,
                    size: 10, // tam thoi de 10 da
                    keyword: searchKeyword,
                },
                fetchOption: {
                    signal,
                },
            }).then((res) => {
                return res.data?.content
            })

            try {
                if (!actorsData) {
                    throw new Error("Có lỗi khi lấy dữ liệu")
                }

                setSearchedData(actorsData)
            } catch (error) {
                // bỏ qua error của abort + ép kiểu
                const err = error as Error
                if (err.name !== "AbortError") {
                    console.error(err.message)
                }
            }
        }

        fetchData()

        return () => {
            controller.abort()
        }
    }, [searchKeyword])

    const handleModalOpenChange = (open: boolean) => {
        setTmpSelectedItems([...selectedItems])
        setIsModalOpen(open)
    }

    const handleToggleItem = (curItem: IActor) => {
        if (!tmpSelectedItems.some((item) => item.id === curItem.id)) {
            setTmpSelectedItems([...tmpSelectedItems, curItem])
        } else {
            let newList = []
            for (let item of tmpSelectedItems) {
                if (item.id !== curItem.id) {
                    newList.push(item)
                } else {
                    continue
                }
            }
            setTmpSelectedItems([...newList])
        }
    }

    const handleSubmit = () => {
        setSelectedItems([...tmpSelectedItems])
        setActorIds(tmpSelectedItems.map((item) => item.id))
        setSearchKeyword("")
        setIsModalOpen(false)
    }

    const handleRemoveItem = (curItem: IActor) => {
        let newList = []
        for (let item of selectedItems) {
            if (item.id !== curItem.id) {
                newList.push(item)
            } else {
                continue
            }
        }
        setSelectedItems([...newList])
    }

    return (
        <div className={cn("max-w-[364px]", className)}>
            <h3 className="group/field-label peer/field-label flex w-fit items-center gap-2 text-sm leading-snug font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 group-data-[disabled=true]/field:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50 has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary/5 has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col has-[>[data-slot=field]]:rounded-md has-[>[data-slot=field]]:border dark:has-data-[state=checked]:bg-primary/10 [&>*]:data-[slot=field]:p-4">
                Chọn diễn viên
            </h3>
            <div className="mt-3 flex w-full items-center justify-between gap-2 rounded-md border border-input bg-transparent px-3 py-2 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 data-[placeholder]:text-muted-foreground data-[size=default]:h-9 data-[size=sm]:h-8 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2 dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground">
                {!selectedItems.length ? (
                    <Button
                        type="button"
                        className="h-auto cursor-pointer bg-transparent pl-0! font-normal text-base-color hover:bg-transparent"
                        onClick={() => setIsModalOpen(true)}
                    >
                        Nhấn để tìm kiếm
                    </Button>
                ) : (
                    <div className="flex flex-wrap gap-2">
                        {selectedItems.map((item) => (
                            <Badge
                                key={item.id}
                                variant="outline"
                                className="py-1"
                            >
                                <Avatar className="relative size-8 overflow-hidden rounded-full">
                                    {item.avatarURL && (
                                        <AvatarImage
                                            src={gnrAvatarURL(item.avatarURL)}
                                        />
                                    )}
                                    <AvatarFallback className="cursor-default bg-neutral-50/20 text-2xl">
                                        {item.name.at(0)?.toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <p>{item.name}</p>
                                <Button
                                    className="h-auto cursor-pointer bg-transparent p-1 pr-0! hover:bg-transparent"
                                    onClick={() => handleRemoveItem(item)}
                                >
                                    <CircleX />
                                </Button>
                            </Badge>
                        ))}
                    </div>
                )}
                <Button
                    type="button"
                    className="h-auto cursor-pointer bg-transparent pr-0! hover:bg-transparent"
                    onClick={() => setIsModalOpen(true)}
                >
                    <Plus />
                </Button>
            </div>
            <Dialog open={isModalOpen} onOpenChange={handleModalOpenChange}>
                <DialogTrigger className="sr-only">Open</DialogTrigger>
                <DialogContent className="">
                    <DialogHeader>
                        <DialogTitle>Thêm diễn viên tham gia</DialogTitle>
                        <DialogDescription className="sr-only">
                            This action cannot be undone. This will permanently
                            delete your account and remove your data from our
                            servers.
                        </DialogDescription>
                        <InputGroup className="mt-3">
                            <InputGroupInput
                                placeholder="Tìm kiếm..."
                                value={searchKeyword}
                                onChange={(e) =>
                                    setSearchKeyword(e.target.value)
                                }
                            />
                            <InputGroupAddon>
                                <Search />
                            </InputGroupAddon>
                            {!!searchedData.length && (
                                <InputGroupAddon align="inline-end">
                                    {searchedData.length} kết quả
                                </InputGroupAddon>
                            )}
                        </InputGroup>
                        <div className="mt-3 flex h-80">
                            {!searchKeyword ? (
                                <p className="m-auto text-center text-base-color">
                                    Nhập để bắt đầu tìm kiếm
                                </p>
                            ) : !searchedData.length ? (
                                <p className="m-auto text-center text-base-color">
                                    Không tìm thấy kết quả
                                </p>
                            ) : (
                                <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(150px,1fr))] items-start gap-3.5 overflow-y-auto p-2 [&::-webkit-scrollbar]:w-0.5 [&::-webkit-scrollbar-thumb]:bg-neutral-300">
                                    {searchedData.map((curItem) => (
                                        <Card
                                            key={curItem.id}
                                            className={cn(
                                                "cursor-pointer bg-white text-neutral-800 transition-colors duration-500",
                                                tmpSelectedItems.some(
                                                    (item) =>
                                                        item.id === curItem.id
                                                ) &&
                                                    "outline-2 outline-neutral-500"
                                            )}
                                            onClick={() =>
                                                handleToggleItem(curItem)
                                            }
                                        >
                                            <div className="transition-opacity duration-500 starting:opacity-25">
                                                <CardContent>
                                                    <div className="relative mx-auto size-15 overflow-hidden rounded-full">
                                                        <Image
                                                            src={gnrAvatarURL(
                                                                curItem.avatarURL
                                                            )}
                                                            alt="avatar"
                                                            fill
                                                        />
                                                    </div>
                                                    <h2 className="mt-1 text-center text-[16px] font-semibold">
                                                        {curItem.name}
                                                    </h2>
                                                    <p className="text-center text-neutral-700">
                                                        {gnrSex(curItem.sex)}
                                                    </p>
                                                    <p className="text-center text-neutral-700">
                                                        {gnrCountryVietName(
                                                            curItem.nationality
                                                        )}
                                                    </p>
                                                </CardContent>
                                            </div>
                                        </Card>
                                    ))}
                                </div>
                            )}
                        </div>
                    </DialogHeader>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="outline">Hủy</Button>
                        </DialogClose>
                        <Button type="submit" onClick={handleSubmit}>
                            Xác nhận
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
