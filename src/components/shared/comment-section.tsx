"use client"

import { cn } from "@/lib/utils"
import { sendRequest } from "@/utils/fetch.wrapper"
import { MessageSquareMore, TriangleAlert } from "lucide-react"
import { useAuthModal } from "../provider/auth.modal.provider"
import CommentForm from "./comment-form"
import CommentView from "./comment-view"
import { RefObject, useEffect, useState } from "react"
import { useSession } from "next-auth/react"

interface Props {
    className?: string
    filmId: string
    commentFormRef: RefObject<HTMLDivElement | null>
}

export default function CommentSection({
    className,
    filmId,
    commentFormRef,
}: Props) {
    const { data: session } = useSession()
    const { isAuthModalOpen, setIsAuthModalOpen } = useAuthModal()
    const [commentsData, setCommentsData] = useState<
        IPaginate<IComment> | undefined
    >()
    const [commentReloadTrigger, setCommentReloadTrigger] = useState(false) // tạm thời trick lỏ, có lẽ phải swr hoặc react query

    const header = session
        ? {
              Authorization: `Bearer ${session.accessToken}`,
          }
        : {}

    useEffect(() => {
        const fetchData = async () => {
            const res = await sendRequest<IResponse<IPaginate<IComment>>>({
                url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/comments/${filmId}/tree`,
                method: "GET",
                queryParams: {
                    size: 10000, // get all
                    page: 0,
                },
                headers: header,
                // nextOption: {
                //     next: {
                //         tags: ["comment"],
                //     },
                // },
            }).then((res) => res.data)

            res && setCommentsData(res)
        }

        fetchData()
    }, [session, filmId, commentReloadTrigger])

    if (!commentsData) {
        return `Loading...`
    }

    return (
        <div className={cn(className)}>
            <div className="flex items-center gap-3">
                <MessageSquareMore />
                <h2 className="text-2xl font-bold">
                    Bình luận ({commentsData.totalElements})
                </h2>
                <p className="flex items-center gap-1 text-yellow-200">
                    <TriangleAlert size={15} />
                    Đang triển khai tính năng reply comment
                </p>
            </div>
            {!session && (
                <p className="mt-5 text-base-color">
                    Vui lòng{" "}
                    <span
                        className="cursor-pointer text-primary-color"
                        onClick={() => setIsAuthModalOpen(true)}
                    >
                        đăng nhập
                    </span>{" "}
                    để tham gia bình luận
                </p>
            )}
            <div className="mt-5">
                <CommentForm
                    ref={commentFormRef}
                    filmId={filmId}
                    formMode="create"
                    commentReloadTriggerCallback={setCommentReloadTrigger}
                />
                <CommentView
                    className="mt-10"
                    filmId={filmId}
                    totalCommentCount={commentsData.totalElements}
                    commentReloadTrigger={commentReloadTrigger}
                    commentReloadTriggerCallback={setCommentReloadTrigger}
                />
            </div>
        </div>
    )
}
