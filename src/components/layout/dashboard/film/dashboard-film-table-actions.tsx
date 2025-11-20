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
import { useStore } from "@/lib/zustand.store"

interface Props {
    filmData: IFilm
}

export default function DashboardUserTableActions({ filmData }: Props) {
    const [isModalOpen, setIsModalOpen] = useState(false)
    const store = useStore()
    const { data: session } = useSession()
    const user = session?.user

    if (!session || !user || user.role !== "ADMIN") {
        return "Nếu thấy dòng này -> bug logic"
    }

    const handleDelete = async () => {
        const res = await sendRequest<IResponse<void>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/films/${filmData.id}`,
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${session.accessToken}`,
            },
        })

        if (res.success) {
            // xóa luôn đống dữ liệu trong phiên đang upload
            store.setFilmSlug("")
            store.setUploadedFilm(null)
            store.setUploadedThumbnail(null)
            store.setUploadedPoster(null)
            store.setUploadedSubtitles([])
            store.setFilmUploadedPercent(0)

            // cần thêm state để lưu revoke, nma thôi kệ, tạm chưa cần thiết
            // update: giờ thì cần rồi đấy
            URL.revokeObjectURL(store.thumbnailObjectURL)
            URL.revokeObjectURL(store.posterObjectURL)
            store.setThumbnailObjectURL("")
            store.setPosterObjectURL("")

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
                    onClick={() => navigator.clipboard.writeText(filmData.id)}
                >
                    <Clipboard />
                    Sao chép ID
                </DropdownMenuItem>
                <DropdownMenuItem
                    onClick={() => navigator.clipboard.writeText(filmData.slug)}
                >
                    <Clipboard />
                    Sao chép Slug
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    className="text-red-400 hover:text-red-500!"
                    onClick={handleDelete}
                >
                    <UserRoundX /> Xóa phim
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
