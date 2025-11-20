"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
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
import { Input } from "@/components/ui/input"

import { toast } from "sonner"
import { Dispatch, SetStateAction, useState } from "react"
import { LoaderCircle } from "lucide-react"
import { sendRequest } from "@/utils/fetch.wrapper"
import { sleep } from "@/utils/utils"
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { useSession } from "next-auth/react"

const formSchema = z.object({
    name: z
        .string()
        .min(1, {
            message: "Tên chủ đề không được để trống !",
        })
        .max(15, {
            message: "Tên cần ngắn gọn hơn !",
        }),
    description: z
        .string()
        .min(1, {
            message: "Mô tả không được để trống !",
        })
        .max(20, {
            message: "Mô tả cần ngắn gọn hơn !",
        }),
})

interface Props {
    setIsModalOpen: Dispatch<SetStateAction<boolean>>
    setAddedItems: Dispatch<SetStateAction<string[]>>
    setTriggerRefetchData: Dispatch<SetStateAction<boolean>>
}

export default function DashboardTopicAddForm({
    setIsModalOpen,
    setAddedItems,
    setTriggerRefetchData,
}: Props) {
    const [isLoading, setIsLoading] = useState(false)
    const { data: session } = useSession()
    const user = session?.user

    if (!session || !user || user.role !== "ADMIN") {
        return "Nếu thấy dòng này -> bug logic"
    }

    // 1. Define your form.
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
            description: "",
        },
    })

    // 2. Define a submit handler.
    async function onSubmit(values: z.infer<typeof formSchema>) {
        // Do something with the form values.
        // ✅ This will be type-safe and validated.
        // console.log(values)

        setIsLoading(true)
        // debugger
        const res = await sendRequest<IResponse<ITopic>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/topics`,
            method: "POST",
            headers: {
                Authorization: `Bearer ${session!.accessToken}`,
            },
            body: {
                name: values.name,
                description: values.description,
            },
        })

        if (res.success && res.data) {
            setIsLoading(false)
            setIsModalOpen(false)
            await sleep(100) // tránh flick modal
            setTriggerRefetchData((c) => !c)
            setAddedItems([res.data.id])
            toast.success(res.message)
        } else {
            setIsLoading(false)
            toast.error(res.message)
        }
    }

    return (
        <Form {...form}>
            <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="mt-3 space-y-6"
            >
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Tên chủ đề</FormLabel>
                            <FormControl>
                                <Input autoComplete="" {...field} />
                            </FormControl>
                            {/* <FormDescription>
                                        This is your public display name.
                                    </FormDescription> */}
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FieldGroup>
                    <Controller
                        name="description"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel
                                    htmlFor="form-rhf-textarea-about"
                                    className="text-[12px]"
                                >
                                    Mô tả
                                </FieldLabel>
                                <Textarea
                                    {...field}
                                    id="form-rhf-textarea-about"
                                    aria-invalid={fieldState.invalid}
                                    placeholder="Mô tả ngắn..."
                                    className="min-h-[120px] border-neutral-800/20"
                                />
                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </Field>
                        )}
                    />
                </FieldGroup>
                <div className="ml-auto flex w-fit gap-4">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsModalOpen(false)}
                    >
                        Hủy
                    </Button>
                    <Button type="submit" disabled={isLoading}>
                        {isLoading && <LoaderCircle className="animate-spin" />}
                        Tạo mới
                    </Button>
                </div>
            </form>
        </Form>
    )
}
