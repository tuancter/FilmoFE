import { gnrAvatarURL, sleep, timeCounter } from "@/utils/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
    Crown,
    Flag,
    Infinity,
    Mars,
    Pencil,
    ShieldCheck,
    ThumbsUp,
    Trash,
    Venus,
    VenusAndMars,
} from "lucide-react"

import Link from "next/link"
import { badWords } from "@vnphu/vn-badwords"

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { sendRequest } from "@/utils/fetch.wrapper"
import { useSession } from "next-auth/react"
import { toast } from "sonner"
import { revalidateCommentTag } from "@/app/server_function/action"
import { Dispatch, SetStateAction, useState } from "react"
import CommentForm from "./comment-form"

interface Props {
    commentData: IComment
    filmId: string
    commentReloadTriggerCallback: Dispatch<SetStateAction<boolean>>
}

export default function CommentViewItem({
    commentData,
    filmId,
    commentReloadTriggerCallback,
}: Props) {
    const { data: session } = useSession()
    const [isEditOpen, setIsEditOpen] = useState(false)

    const handleLikeComment = async () => {
        if (!session) {
            toast.warning("Bạn cần đăng nhập để sử dụng tính năng này")
            return
        }

        const res = await sendRequest<IResponse<IComment>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/comments/${commentData.id}/like`,
            headers: {
                Authorization: `Bearer ${session.accessToken}`,
            },
            method: "POST",
        })

        if (!res.success) {
            toast.error(res.message)
        } else {
            commentReloadTriggerCallback((c) => !c)
            // toast.success(res.message)
        }
    }

    const handleDeleteComment = async () => {
        if (!session) {
            toast.warning(
                "Nếu toast này hiện lên thì có lỗi logic phía front-end"
            )
            return
        }

        const res = await sendRequest<IResponse<IComment>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/comments/${commentData.id}`,
            headers: {
                Authorization: `Bearer ${session.accessToken}`,
            },
            method: "DELETE",
        })

        if (!res.success) {
            toast.error(res.message)
        } else {
            await sleep(100) // tránh flash modal
            // revalidateCommentTag()
            commentReloadTriggerCallback((c) => !c)
            toast.success(res.message)
        }
    }

    return (
        <div className="flex gap-4 transition-[opacity,translate] duration-500 starting:translate-y-10 starting:opacity-0">
            <Avatar className="size-12">
                {commentData.user?.avatarURL && (
                    <AvatarImage
                        src={gnrAvatarURL(commentData.user?.avatarURL)}
                        className="object-cover"
                    />
                )}
                <AvatarFallback className="bg-neutral-50/20">
                    {commentData.user?.displayName.at(0)?.toUpperCase()}
                </AvatarFallback>
            </Avatar>
            <div className="flex-1">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                        {commentData.user.role === "ADMIN" && (
                            <ShieldCheck size={15} className="text-green-400" />
                        )}
                        {commentData.user.currentPlan !== "FREE" && (
                            <Crown size={15} className="text-primary-color" />
                        )}
                        <span className="text-neutral-50">
                            {commentData.user.displayName}
                        </span>
                    </div>
                    <div>
                        {commentData.user.sex === "MALE" && (
                            <Mars size={15} className="text-primary-color" />
                        )}
                        {commentData.user.sex === "FEMALE" && (
                            <Venus size={15} className="text-primary-color" />
                        )}
                        {commentData.user.sex === "OTHER" && (
                            <Infinity
                                size={15}
                                className="text-primary-color"
                            />
                        )}
                        {!commentData.user.sex && (
                            <VenusAndMars
                                size={15}
                                className="text-primary-color"
                            />
                        )}
                    </div>
                    <div className="text-[11px] text-base-color">
                        {timeCounter(commentData.createdAt)}
                    </div>
                </div>
                {!isEditOpen ? (
                    <p className="text-base- mt-2 text-base-color transition-[opacity,transform] duration-500 starting:scale-0 starting:opacity-0">
                        {badWords(commentData.content, "*")}
                    </p>
                ) : (
                    <div className="mt-2 transition-all duration-500 starting:scale-50 starting:opacity-0">
                        <CommentForm
                            commentId={commentData.id}
                            formMode="update"
                            initialValue={commentData.content}
                            closeUpdateFormCallback={setIsEditOpen}
                            commentReloadTriggerCallback={
                                commentReloadTriggerCallback
                            }
                        />
                    </div>
                )}
                <div className="mt-3 flex gap-4">
                    <div className="flex min-w-[30px] items-center gap-1.5">
                        <ThumbsUp
                            size={15}
                            onClick={handleLikeComment}
                            {...(commentData.liked ? { fill: "#fff" } : {})}
                        />
                        <span className="cursor-default">
                            {commentData.likeCount}
                        </span>
                    </div>
                    {commentData.canModify && (
                        <div className="text- flex items-center">
                            <div
                                className="cursor-pointer p-2 text-base-color hover:text-yellow-400"
                                onClick={() => setIsEditOpen((c) => !c)}
                            >
                                <Pencil size={13} />
                            </div>
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <div className="cursor-pointer p-2 text-base-color hover:text-red-400">
                                        <Trash size={13} />
                                    </div>
                                </AlertDialogTrigger>
                                <AlertDialogContent className="border-none bg-bg-2 text-neutral-50/80">
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>
                                            Bạn có chắc chắn muốn xóa bình luận
                                            này?
                                        </AlertDialogTitle>
                                        <AlertDialogDescription>
                                            Hành động này không thể hoàn tác.
                                            Bình luận của bạn sẽ bị xóa vĩnh
                                            viễn khỏi máy chủ của chúng tôi.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel className="border-none bg-neutral-900/20 hover:bg-neutral-900/40 hover:text-neutral-50/90">
                                            Hủy bỏ
                                        </AlertDialogCancel>
                                        <AlertDialogAction
                                            className="border-none bg-primary-color font-semibold text-primary-button-text hover:bg-primary-color-hover hover:text-primary-button-text"
                                            onClick={handleDeleteComment}
                                        >
                                            Xác nhận
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </div>
                    )}
                    <Link
                        href={
                            "mailto:noone.whos024@gmail.com?subject=Báo%20cáo%20vi%20phạm%20-%20Filmo&body=Xin%20chào%20đội%20ngũ%20Filmo,%0D%0A%0D%0ATôi%20cần%20được%20báo%20cáo%20về%20bình%20luận:%20_____________________%0D%0A%0D%0AThông%20tin%20liên%20hệ:%0D%0A- Họ%20và%20tên:%20_____________________%0D%0A- Số%20điện%20thoại:%20_____________________%0D%0A- Email:%20_____________________%0D%0A%0D%0AXin%20cảm%20ơn!"
                        }
                        className="ml-10 flex cursor-pointer items-center gap-1"
                    >
                        <Flag size={15} />
                        <span className="text-[12px]">Báo cáo vi phạm</span>
                    </Link>
                </div>
            </div>
        </div>
    )
}
