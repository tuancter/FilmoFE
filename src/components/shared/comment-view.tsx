"use client"

import { cn } from "@/lib/utils"
import { Dispatch, SetStateAction, useEffect, useState } from "react"
import { sendRequest } from "@/utils/fetch.wrapper"

import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { useSession } from "next-auth/react"
import CommentViewItem from "./comment-view-item"

interface Props {
    className?: string
    filmId: string
    totalCommentCount: number
    commentReloadTrigger: boolean
    commentReloadTriggerCallback: Dispatch<SetStateAction<boolean>>
}

export default function CommentView({
    className,
    filmId,
    totalCommentCount,
    commentReloadTrigger,
    commentReloadTriggerCallback,
}: Props) {
    const { data: session } = useSession()

    const [commentsData, setCommentsData] = useState<IComment[] | []>([])
    const [commentsSize, setCommentsSize] = useState(10)
    const [sortDirection, setSortDirection] = useState<string>("desc")

    useEffect(() => {
        let isMounted = true // có thể dùng abortController thay thế
        const header = session
            ? {
                  Authorization: `Bearer ${session.accessToken}`,
              }
            : {}

        sendRequest<IResponse<IPaginate<IComment>>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/comments/${filmId}/tree`,
            method: "GET",
            headers: header,
            queryParams: {
                size: commentsSize,
                page: 0,
                sortBy: "createdAt",
                direction: sortDirection,
            },
        }).then((res) => {
            if (isMounted) {
                setCommentsData(res.data?.content || [])
            }
        })

        return () => {
            isMounted = false
        }
    }, [
        commentsSize,
        sortDirection,
        session, // quả session này chí mạng thật, vô tình giúp trigger update like realtime (fact: rời đi rồi focus lại tab là auto refresh session)
        totalCommentCount,
        commentReloadTrigger,
    ])

    if (!commentsData.length) {
        return (
            <div className="mt-15">
                <p className="text-center">
                    Hãy trở thành người đầu tiên bình luận
                </p>
            </div>
        )
    }

    return (
        <div className={cn(className)}>
            <div>
                <Select
                    value={sortDirection}
                    onValueChange={(value) => setSortDirection(value)}
                >
                    <SelectTrigger className="w-[150px] border-none border-bg-4 bg-bg-2">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="border-none">
                        <SelectGroup>
                            <SelectItem
                                value="desc"
                                className="hover:bg-primary-color focus:bg-primary-color"
                            >
                                Mới nhất
                            </SelectItem>
                            <SelectItem
                                value="asc"
                                className="hover:bg-primary-color focus:bg-primary-color"
                            >
                                Cũ nhất
                            </SelectItem>
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </div>
            <div className="mt-4 flex flex-col gap-8">
                {commentsData.map((comment) => (
                    <CommentViewItem
                        key={comment.id}
                        commentData={comment}
                        filmId={filmId}
                        commentReloadTriggerCallback={
                            commentReloadTriggerCallback
                        }
                    />
                ))}
            </div>
            {commentsSize < totalCommentCount && (
                <div
                    className="mt-10 cursor-pointer text-primary-color"
                    onClick={() => setCommentsSize((c) => c + 5)}
                >
                    Xem thêm bình luận...
                </div>
            )}
        </div>
    )
}
