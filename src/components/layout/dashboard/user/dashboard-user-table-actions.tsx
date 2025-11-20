"use client"

import {
    CircleOff,
    Clipboard,
    MoreHorizontal,
    RefreshCw,
    UserRoundX,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useSession } from "next-auth/react"
import { sendRequest } from "@/utils/fetch.wrapper"
import { toast } from "sonner"
import { revalidateUsersTag } from "@/app/server_function/action"
import { useState } from "react"
import { sleep } from "@/utils/utils"

interface Props {
    userData: IUser
}

export default function DashboardUserTableActions({ userData }: Props) {
    const [isModalOpen, setIsModalOpen] = useState(false)
    const { data: session } = useSession()
    const user = session?.user

    if (!session || !user || user.role !== "ADMIN") {
        return "Nếu thấy dòng này -> bug logic"
    }

    const handleChangeRole = async () => {
        const targetRole = userData.role === "ADMIN" ? "USER" : "ADMIN"

        const res = await sendRequest<IResponse<void>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/users/${userData.id}/role?role=${targetRole}`,
            method: "PUT",
            headers: {
                Authorization: `Bearer ${session.accessToken}`,
            },
        })

        if (res.success) {
            toast.success(res.message)
            setIsModalOpen(false)
            await sleep(100) // tránh flick modal
            revalidateUsersTag()
        } else {
            toast.error(res.message)
        }
    }

    const handleToggleStatus = async () => {
        const targetStatus = userData.status === "ACTIVE" ? "BANNED" : "ACTIVE"

        const res = await sendRequest<IResponse<void>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/users/${userData.id}/status?status=${targetStatus}`,
            method: "PUT",
            headers: {
                Authorization: `Bearer ${session.accessToken}`,
            },
        })

        if (res.success) {
            toast.success(res.message)
            setIsModalOpen(false)
            await sleep(100) // tránh flick modal
            revalidateUsersTag()
        } else {
            toast.error(res.message)
        }
    }

    const handleDelete = async () => {
        const res = await sendRequest<IResponse<void>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/users/${userData.id}`,
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${session.accessToken}`,
            },
        })

        if (res.success) {
            toast.success(res.message)
            setIsModalOpen(false)
            await sleep(100) // tránh flick modal
            revalidateUsersTag()
        } else {
            toast.error(res.message)
        }
    }

    return (
        <DropdownMenu
            open={isModalOpen}
            onOpenChange={() => setIsModalOpen((c) => !c)}
        >
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                    <span className="sr-only">Open menu</span>
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                className="bg-white text-neutral-900"
            >
                <DropdownMenuLabel>Hành động</DropdownMenuLabel>
                <DropdownMenuItem
                    onClick={() => navigator.clipboard.writeText(userData.id)}
                >
                    <Clipboard />
                    Sao chép ID
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleChangeRole}>
                    <RefreshCw /> Thay đổi vai trò
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleToggleStatus}>
                    <CircleOff /> Khóa / mở khóa
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    className="text-red-400 hover:text-red-500!"
                    onClick={handleDelete}
                >
                    <UserRoundX /> Xóa người dùng
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
