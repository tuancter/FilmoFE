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
    FieldContent,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { useSession } from "next-auth/react"
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
    InputGroupText,
} from "@/components/ui/input-group"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"

const qualityList = [480, 720, 1080, 2160]

const formSchema = z.object({
    code: z
        .string()
        .min(1, {
            message: "Mã gói không được để trống !",
        })
        .max(10, {
            message: "Mã gói cần ngắn gọn hơn !",
        }),
    name: z
        .string()
        .min(1, {
            message: "Tên gói không được để trống !",
        })
        .max(15, {
            message: "Tên gói cần ngắn gọn hơn !",
        }),
    description: z
        .string()
        .min(1, {
            message: "Mô tả không được để trống !",
        })
        .max(30, {
            message: "Mô tả cần ngắn gọn hơn !",
        }),
    pricePerMonth: z.coerce
        .number<number>("Giá tiền không được đẻ trống !")
        .min(0, "Vui lòng nhập giá tiền hợp lệ !"),
    maxQualityP: z.coerce.number<number>(
        "Chất lượng tối đa không được đẻ trống !"
    ),
    allowVip: z.boolean(),
    trial: z.boolean(),
})

interface Props {
    subscriptionData: ISubscriptionPlan
    setIsUpdateModalOpen: Dispatch<SetStateAction<boolean>>
    setTriggerRefetchData: Dispatch<SetStateAction<boolean>>
}

export default function DashboardSubscriptionUpdateForm({
    subscriptionData,
    setIsUpdateModalOpen,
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
            code: subscriptionData.code,
            name: subscriptionData.name,
            description: subscriptionData.description,
            pricePerMonth: subscriptionData.pricePerMonth,
            maxQualityP: subscriptionData.maxQualityP,
            allowVip: subscriptionData.allowVip,
            trial: subscriptionData.trial,
        },
    })

    // 2. Define a submit handler.
    async function onSubmit(values: z.infer<typeof formSchema>) {
        // Do something with the form values.
        // ✅ This will be type-safe and validated.
        // console.log(values)

        setIsLoading(true)
        // debugger
        const res = await sendRequest<IResponse<ISubscriptionPlan>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/subscriptions/plans/${subscriptionData.id}`,
            method: "PUT",
            headers: {
                Authorization: `Bearer ${session!.accessToken}`,
            },
            body: {
                ...values,
                defaultPlan: false, // chưa cần dùng option này, tạm hardcode
            },
        })

        if (res.success && res.data) {
            setIsLoading(false)
            setIsUpdateModalOpen(false)
            await sleep(100) // tránh flick modal
            setTriggerRefetchData((c) => !c)
            toast.success(res.message)
        } else {
            setIsLoading(false)
            toast.error(res.message)
        }
    }

    const handleDelete = async () => {
        if (subscriptionData.code === "FREE") {
            toast.error("Không thể xóa gói miễn phí mặc định !")
            return
        }

        const res = await sendRequest<IResponse<ISubscriptionPlan>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/subscriptions/plans/${subscriptionData.id}`,
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${session!.accessToken}`,
            },
        })

        if (res.success) {
            setIsLoading(false)
            setIsUpdateModalOpen(false)
            await sleep(100) // tránh flick modal
            setTriggerRefetchData((c) => !c)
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
                    name="code"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Mã gói</FormLabel>
                            <FormControl>
                                <Input autoComplete="" {...field} />
                            </FormControl>
                            <FormDescription className="text-[13px]">
                                Ví dụ: FREE, STANDARD, ...
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Tên gói</FormLabel>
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
                                    className="text-[13px]"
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
                <FormField
                    control={form.control}
                    name="pricePerMonth"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Giá gói</FormLabel>
                            <FormControl>
                                <InputGroup>
                                    <InputGroupInput
                                        type="number"
                                        autoComplete=""
                                        {...field}
                                    />
                                    <InputGroupAddon align="inline-end">
                                        <InputGroupText>VND</InputGroupText>
                                    </InputGroupAddon>
                                </InputGroup>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FieldGroup>
                    <Controller
                        name="maxQualityP"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field
                                orientation="responsive"
                                data-invalid={fieldState.invalid}
                            >
                                <FieldContent>
                                    <FieldLabel htmlFor="form-rhf-select-language">
                                        Chất lượng tối đa
                                    </FieldLabel>
                                    <FieldDescription className="sr-only">
                                        For best results, select the language
                                        you speak.
                                    </FieldDescription>
                                    {fieldState.invalid && (
                                        <FieldError
                                            errors={[fieldState.error]}
                                        />
                                    )}
                                </FieldContent>
                                <Select
                                    name={field.name}
                                    value={field.value.toString()}
                                    onValueChange={field.onChange}
                                >
                                    <SelectTrigger
                                        id="form-rhf-select-language"
                                        aria-invalid={fieldState.invalid}
                                        className="min-w-[120px]"
                                    >
                                        <SelectValue placeholder="Select" />
                                    </SelectTrigger>
                                    <SelectContent
                                        position="item-aligned"
                                        className="bg-white text-neutral-800"
                                    >
                                        {qualityList.map((quality) => (
                                            <SelectItem
                                                key={quality}
                                                value={quality.toString()}
                                            >
                                                {quality}p
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </Field>
                        )}
                    />
                </FieldGroup>
                <Controller
                    name="allowVip"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field
                            orientation="horizontal"
                            data-invalid={fieldState.invalid}
                        >
                            <FieldContent>
                                <FieldLabel htmlFor="form-rhf-switch-twoFactor">
                                    Cho phép xem phim trả phí
                                </FieldLabel>
                                <FieldDescription>
                                    Tùy chọn cho phép người dùng mở khóa nội
                                    dung trả phí
                                </FieldDescription>
                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </FieldContent>
                            <Switch
                                id="form-rhf-switch-twoFactor"
                                name={field.name}
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                aria-invalid={fieldState.invalid}
                            />
                        </Field>
                    )}
                />
                <Controller
                    name="trial"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field
                            orientation="horizontal"
                            data-invalid={fieldState.invalid}
                        >
                            <FieldContent>
                                <FieldLabel htmlFor="form-rhf-switch-twoFactor">
                                    Cho phép dùng thử
                                </FieldLabel>
                                <FieldDescription>
                                    Đánh dấu gói là dùng thử
                                </FieldDescription>
                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </FieldContent>
                            <Switch
                                id="form-rhf-switch-twoFactor"
                                name={field.name}
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                aria-invalid={fieldState.invalid}
                            />
                        </Field>
                    )}
                />
                <div className="flex gap-4">
                    <Button
                        type="button"
                        className="cursor-pointer bg-transparent pl-0 text-red-400 hover:bg-transparent"
                        onClick={handleDelete}
                    >
                        Xóa gói hiện tại
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        className="ml-auto"
                        onClick={() => setIsUpdateModalOpen(false)}
                    >
                        Hủy
                    </Button>
                    <Button type="submit" disabled={isLoading}>
                        {isLoading && <LoaderCircle className="animate-spin" />}
                        Cập nhật
                    </Button>
                </div>
            </form>
        </Form>
    )
}
