"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Textarea } from "@/components/ui/textarea"
import { SendHorizontal, TriangleAlert } from "lucide-react"
import { Dispatch, RefObject, SetStateAction, useEffect, useState } from "react"
import { badWords, blackList } from "@vnphu/vn-badwords"

import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from "@/components/ui/hover-card"
import { sendRequest } from "@/utils/fetch.wrapper"
import { useSession } from "next-auth/react"
import { cn } from "@/lib/utils"

const FormSchema = z.object({
    comment: z.string("Vui lòng nhập nội dung bình luận").max(100, {
        message: "Bình luận của bạn không được dài quá 100 ký tự",
    }),
})

interface Props {
    filmId?: string
    commentId?: string
    formMode: "create" | "update"
    initialValue?: string
    closeUpdateFormCallback?: Dispatch<SetStateAction<boolean>>
    commentReloadTriggerCallback: Dispatch<SetStateAction<boolean>>
    ref?: RefObject<HTMLDivElement | null>
}

export default function CommentForm({
    filmId,
    commentId,
    formMode,
    initialValue,
    closeUpdateFormCallback,
    commentReloadTriggerCallback,
    ref,
}: Props) {
    if (formMode === "create" && !filmId) {
        return (
            <div className="text-red-400">
                "Lỗi: Comment form create mode phải truyền filmId"
            </div>
        )
    }
    if (formMode === "update" && !commentId) {
        return (
            <div className="text-red-400">
                "Lỗi: Comment form update mode phải truyền commentId"
            </div>
        )
    }

    const { data: session } = useSession()

    const [badwordsMatch, setBadwordsMatch] = useState<string[] | null>(null)
    const [badwordsCount, setBadwordsCount] = useState(0)

    const form = useForm<z.infer<typeof FormSchema>>({
        resolver: zodResolver(FormSchema),
        defaultValues: {
            comment: initialValue,
        },
    })

    async function onSubmit(data: z.infer<typeof FormSchema>) {
        if (!session) {
            toast.warning("Bạn cần đăng nhập để bình luận!")
            return
        }

        const body =
            formMode === "create"
                ? { content: data.comment, parentId: null }
                : { content: data.comment }

        const url =
            formMode === "create"
                ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/comments/${filmId}`
                : `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/comments/${commentId}`

        const res = await sendRequest<IResponse<IComment>>({
            url: url,
            headers: {
                Authorization: `Bearer ${session.accessToken}`,
            },
            method: formMode === "create" ? "POST" : "PUT",
            body: body,
        })

        if (!res.data) {
            toast.error(res.message)
        } else {
            // revalidateCommentTag()
            commentReloadTriggerCallback((c) => !c)
            form.setValue("comment", "") // tạm thời để backend check input rỗng
            toast.success(res.message)

            if (closeUpdateFormCallback) {
                closeUpdateFormCallback((c) => !c)
            }
        }
    }

    const comment = form.watch("comment") || ""

    useEffect(() => {
        badWords(comment, "*", (badwordsMatch, count) => {
            // if (count !== badwordsCount) {    // tăng hiệu năng nhưng giảm độ chính xáx
            setBadwordsMatch(badwordsMatch)
            setBadwordsCount(count)
            // }
        })
    }, [comment])

    return (
        <div ref={ref} className="w-full rounded-[12px] bg-[#ffffff10] p-2">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <FormField
                        control={form.control}
                        name="comment"
                        render={({ field }) => (
                            <FormItem className="relative">
                                {/* <FormLabel>Bio</FormLabel> */}
                                <FormControl>
                                    <Textarea
                                        placeholder={
                                            session
                                                ? `Bình luận hiển thị công khai với tên "${session.user.displayName}"`
                                                : "Viết bình luận"
                                        }
                                        className="h-[113.78px] resize-none border-none bg-(--bg-color) p-4"
                                        {...field}
                                    />
                                </FormControl>
                                {/* <FormDescription>
                                    You can <span>@mention</span> other users
                                    and organizations.
                                </FormDescription> */}
                                <FormMessage className="text-[13px]" />
                                <div className="absolute top-[1px] right-2 text-[11px] text-base-color">
                                    <span
                                        className={cn(
                                            comment.length > 100 &&
                                                "text-red-400"
                                        )}
                                    >
                                        {comment.length}
                                    </span>{" "}
                                    / 100
                                </div>
                            </FormItem>
                        )}
                    />
                    <div className="flex items-center justify-between">
                        {badwordsCount > 0 && (
                            <div className="flex gap-2 pt-1 pl-1 transition-opacity duration-300 starting:opacity-0">
                                <TriangleAlert
                                    size={18}
                                    className="text-primary-color"
                                />
                                <p>
                                    Cảnh báo bình luận của bạn chứa{" "}
                                    {badwordsCount} từ &nbsp;
                                    <HoverCard>
                                        <HoverCardTrigger asChild>
                                            <span className="underline">
                                                khiếm nhã
                                            </span>
                                        </HoverCardTrigger>
                                        <HoverCardContent
                                            side="top"
                                            className="w-max border-none bg-bg-4"
                                        >
                                            <div className="flex gap-3">
                                                {badwordsMatch?.map(
                                                    (badword, index) => (
                                                        <span
                                                            key={index}
                                                            className="text-primary-color"
                                                        >
                                                            {badword}
                                                        </span>
                                                    )
                                                )}
                                            </div>
                                        </HoverCardContent>
                                    </HoverCard>
                                </p>
                            </div>
                        )}
                        <Button
                            type="submit"
                            className="group mt-2 ml-auto flex bg-transparent text-[15px] text-primary-color"
                        >
                            <span>Gửi</span>{" "}
                            <SendHorizontal
                                size={20}
                                className="group-hover:animate-fly-plane"
                            />
                        </Button>
                    </div>
                </form>
            </Form>
        </div>
    )
}
