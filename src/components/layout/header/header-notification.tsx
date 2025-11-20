"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { sendRequest } from "@/utils/fetch.wrapper"
import { timeCounter } from "@/utils/utils"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Bell, CheckCheck, Ellipsis, MailCheck, MailX } from "lucide-react"
import { useSession } from "next-auth/react"
import { toast } from "sonner"
import { useMemo } from "react"

interface Props {
    className?: string
}

export default function HeaderNotification({ className }: Props) {
    const { data: session } = useSession()
    const queryClient = useQueryClient()

    if (!session) {
        return "Nếu thấy dòng này -> bug logic"
    }

    const queryKey = ["notification"]

    const {
        isPending,
        isError,
        data: notificationsData,
        error,
    } = useQuery({
        queryKey,
        queryFn: async () => {
            const notificationsData = await sendRequest<
                IResponse<IPaginate<INotification>>
            >({
                url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/notifications?userId=${session.user.id}`,
                method: "GET",
                queryParams: {
                    page: 0,
                    size: 3636, //test lấy hết đã, làm phân trang sau nếu còn tg
                    sort: "createdAt,desc",
                },
                headers: {
                    Authorization: `Bearer ${session.accessToken}`,
                },
            }).then((res) => res.data?.content)

            if (!notificationsData) {
                return Promise.reject(
                    new Error("Đã có lỗi xảy ra khi fetch data!")
                )
            }

            return notificationsData
        },
    })

    // if (isError && !notificationsData) {
    //     return error.message
    // }

    // if (isPending) {
    // }

    const unReadNotifications = notificationsData?.reduce(
        (accumulator, notification) =>
            accumulator + (notification.read ? 0 : 1),
        0
    )

    const handleRead = async (notificationId: string) => {
        const res = await sendRequest<IResponse<void>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/notifications/mark-read`,
            method: "POST",
            headers: {
                Authorization: `Bearer ${session.accessToken}`,
            },
            body: [notificationId],
        })

        if (res.success) {
            toast.success(res.message)
            queryClient.invalidateQueries({ queryKey })
        } else {
            toast.error(res.message)
        }
    }

    const handleDelete = async (notificationId: string) => {
        const res = await sendRequest<IResponse<void>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/notifications/${notificationId}?userId=${session.user.id}`,
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${session.accessToken}`,
            },
        })

        if (res.success) {
            toast.success(res.message)
            queryClient.invalidateQueries({ queryKey })
        } else {
            toast.error(res.message)
        }
    }

    const handleReadAll = async () => {
        if (notificationsData && notificationsData.length) {
            const res = await sendRequest<IResponse<void>>({
                url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/notifications/mark-read`,
                method: "POST",
                headers: {
                    Authorization: `Bearer ${session.accessToken}`,
                },
                body: [
                    ...notificationsData.map((notification) => notification.id),
                ],
            })

            if (res.success) {
                toast.success(res.message)
                queryClient.invalidateQueries({ queryKey })
            } else {
                toast.error(res.message)
            }
        }
    }

    return (
        <Popover>
            <PopoverTrigger className={cn("relative", className)}>
                <div className="cursor-pointer rounded-full border border-solid border-neutral-50 p-[7px]">
                    <Bell size={18} fill="#fff" />
                </div>
                {!!unReadNotifications && (
                    <div className="absolute -top-1 -right-1">
                        <Badge className="h-auto rounded-full bg-red-400 px-1 py-0">
                            {unReadNotifications}
                        </Badge>
                    </div>
                )}
            </PopoverTrigger>
            <PopoverContent
                align="end"
                sideOffset={13}
                className="h-96 overflow-y-auto border-none p-0 [&::-webkit-scrollbar]:w-0.5 [&::-webkit-scrollbar-thumb]:bg-bg-5 [&::-webkit-scrollbar-track]:bg-transparent"
            >
                <div className="sticky top-0 z-10 flex items-center justify-between bg-bg-2/80 p-2 backdrop-blur-[3px]">
                    <h2 className="ml-1 font-semibold text-primary-color">
                        Thông báo
                    </h2>
                    <Button
                        className="flex h-auto cursor-pointer items-center bg-white/3 p-1 pr-0 hover:bg-white/10"
                        onClick={handleReadAll}
                    >
                        <CheckCheck />
                        Đã đọc
                    </Button>
                </div>
                {!notificationsData?.length ? (
                    <div
                        key={0}
                        className="flex h-75 w-full transition-opacity duration-500 starting:opacity-0"
                    >
                        <div className="m-auto text-base-color">
                            Hiện không có thông báo nào
                        </div>
                    </div>
                ) : (
                    <div key={1} className="flex flex-col gap-2 p-3">
                        {notificationsData?.map((notification) => (
                            <div
                                key={notification.id}
                                className={cn(
                                    "gap-3 rounded-2xl bg-bg-3 p-3 transition-[filter] duration-500",
                                    notification.read && "brightness-75"
                                )}
                            >
                                <div className="flex items-center justify-between">
                                    <h3 className="font-semibold">
                                        {notification.title}
                                    </h3>
                                    <DropdownMenu modal={false}>
                                        <DropdownMenuTrigger>
                                            <Ellipsis
                                                className="rounded-sm hover:bg-white/5"
                                                size={15}
                                            />
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent
                                            align="end"
                                            className="min-w-auto border-none *:hover:bg-white/5! *:hover:text-current!"
                                        >
                                            <DropdownMenuItem
                                                onClick={() =>
                                                    handleRead(notification.id)
                                                }
                                            >
                                                <MailCheck />
                                                Đã đọc
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={() =>
                                                    handleDelete(
                                                        notification.id
                                                    )
                                                }
                                            >
                                                <MailX />
                                                Xóa
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                                <div className="mt-1.5 flex gap-2 *:h-auto *:border-none *:bg-neutral-800/80 *:text-[11px]">
                                    <Badge className="bg-blue-300! text-neutral-800">
                                        {notification.category}
                                    </Badge>
                                    <Badge className="bg-orange-200/90! text-neutral-800">
                                        {timeCounter(notification.createdAt)}
                                    </Badge>
                                </div>
                                <p className="mt-3">{notification.content}</p>
                            </div>
                        ))}
                    </div>
                )}
            </PopoverContent>
        </Popover>
    )
}
