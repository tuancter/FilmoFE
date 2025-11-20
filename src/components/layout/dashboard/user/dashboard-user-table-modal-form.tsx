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

import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Dispatch, SetStateAction, useState } from "react"
import { LoaderCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { sendRequest } from "@/utils/fetch.wrapper"

import {
    Field,
    FieldContent,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldLegend,
    FieldSet,
    FieldTitle,
} from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useSession } from "next-auth/react"
import { Textarea } from "@/components/ui/textarea"
import { gnrAvatarURL, sleep } from "@/utils/utils"
import { revalidateUsersTag } from "@/app/server_function/action"

const sexList = [
    {
        id: "MALE",
        title: "Nam",
    },
    {
        id: "FEMALE",
        title: "Nữ",
    },
    {
        id: "OTHER",
        title: "Khác",
    },
] as const

const formSchema = z.object({
    email: z.email("Email không đúng định dạng !"),
    displayName: z.string().min(4, {
        message: "Tên hiển thị phải dài hơn 4 ký tự !",
    }),
    bio: z.string().max(200, "Bio phải nhỏ hơn 200 ký tự."),
    sex: z.string("Vui lòng chọn giới tính của bạn"),
})

interface Props {
    className?: string
    userData: IUser
    setIsModalOpen: Dispatch<SetStateAction<boolean>>
}

export default function DashboardUserTableModalForm({
    className,
    userData,
    setIsModalOpen,
}: Props) {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)
    const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] =
        useState(false)
    // const [isShowPassword, setIsShowPassword] = useState(false)
    const { data: session } = useSession()
    const user = session?.user

    if (!session || !user || user.role !== "ADMIN") {
        return "Nếu thấy dòng này -> bug logic"
    }

    // 1. Define your form.
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            email: userData.email,
            displayName: userData.displayName,
            bio: userData.bio || "",
            sex: userData.sex || "",
        },
    })

    // 2. Define a submit handler.
    async function onSubmit(values: z.infer<typeof formSchema>) {
        // Do something with the form values.
        // ✅ This will be type-safe and validated.
        // console.log(values)

        setIsLoading(true)
        const res = await sendRequest<IResponse<IUser>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/users/${userData.id}`,
            method: "PUT",
            headers: {
                Authorization: `Bearer ${session!.accessToken}`,
            },
            body: {
                displayName: values.displayName,
                bio: values.bio,
                sex: values.sex,
            },
        })
        if (res.success) {
            setIsLoading(false)
            setIsModalOpen(false)
            await sleep(100) // tránh flick modal
            revalidateUsersTag()

            toast.success(res.message)
        } else {
            setIsLoading(false)
            toast.error(res.message)
        }
    }

    return (
        <div className={cn(className)}>
            <Avatar className="mx-auto size-20 border-2 border-solid border-neutral-800 hover:brightness-90">
                {userData?.avatarURL && (
                    <AvatarImage src={gnrAvatarURL(userData?.avatarURL)} />
                )}
                <AvatarFallback className="cursor-default bg-neutral-50/20 text-2xl">
                    {userData?.displayName.at(0)?.toUpperCase()}
                </AvatarFallback>
            </Avatar>
            <Form {...form}>
                <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-6"
                >
                    <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem className="cursor-not-allowed">
                                <FormLabel className="text-[12px]">
                                    Email
                                </FormLabel>
                                <FormControl>
                                    <Input
                                        {...field}
                                        disabled
                                        className="h-auto border-neutral-800/20 py-2.5 disabled:bg-base-color/20 disabled:text-neutral-700 disabled:opacity-100"
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="displayName"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel className="text-[12px]">
                                    Tên hiển thị
                                </FormLabel>
                                <FormControl>
                                    <Input
                                        autoComplete="name"
                                        {...field}
                                        className="h-auto border-neutral-800/20 py-2.5"
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FieldGroup>
                        <Controller
                            name="bio"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel
                                        htmlFor="form-rhf-textarea-about"
                                        className="text-[12px]"
                                    >
                                        Bio
                                    </FieldLabel>
                                    <Textarea
                                        {...field}
                                        id="form-rhf-textarea-about"
                                        aria-invalid={fieldState.invalid}
                                        placeholder="Mô tả ngắn..."
                                        className="min-h-[120px] border-neutral-800/20"
                                    />
                                    {fieldState.invalid && (
                                        <FieldError
                                            errors={[fieldState.error]}
                                        />
                                    )}
                                </Field>
                            )}
                        />
                    </FieldGroup>
                    <FieldGroup>
                        <Controller
                            name="sex"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <FieldSet data-invalid={fieldState.invalid}>
                                    <FieldLegend className="text-[12px]!">
                                        Giới tính
                                    </FieldLegend>
                                    <RadioGroup
                                        name={field.name}
                                        value={field.value}
                                        onValueChange={field.onChange}
                                        aria-invalid={fieldState.invalid}
                                        className="flex gap-5! *:w-auto"
                                    >
                                        {sexList.map((sex) => (
                                            <Field
                                                key={sex.id}
                                                orientation="horizontal"
                                                data-invalid={
                                                    fieldState.invalid
                                                }
                                            >
                                                <RadioGroupItem
                                                    value={sex.id}
                                                    id={`form-rhf-radiogroup-${sex.id}`}
                                                    aria-invalid={
                                                        fieldState.invalid
                                                    }
                                                    className="bg-neutral-50/70 **:h-full **:w-full **:fill-neutral-800 **:text-neutral-800"
                                                />
                                                <FieldLabel
                                                    htmlFor={`form-rhf-radiogroup-${sex.id}`}
                                                    // className="font-normal"
                                                >
                                                    <span className="text-[13px]">
                                                        {sex.title}
                                                    </span>
                                                </FieldLabel>
                                            </Field>
                                            // <FieldLabel
                                            //     key={sex.id}
                                            //     htmlFor={`form-rhf-radiogroup-${sex.id}`}
                                            // >
                                            //     <Field
                                            //         orientation="horizontal"
                                            //         data-invalid={
                                            //             fieldState.invalid
                                            //         }
                                            //     >
                                            //         <FieldContent>
                                            //             <FieldTitle>
                                            //                 {sex.title}
                                            //             </FieldTitle>
                                            //         </FieldContent>
                                            //         <RadioGroupItem
                                            //             value={sex.id}
                                            //             id={`form-rhf-radiogroup-${sex.id}`}
                                            //             aria-invalid={
                                            //                 fieldState.invalid
                                            //             }
                                            //         />
                                            //     </Field>
                                            // </FieldLabel>
                                        ))}
                                    </RadioGroup>
                                    {fieldState.invalid && (
                                        <FieldError
                                            errors={[fieldState.error]}
                                        />
                                    )}
                                </FieldSet>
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
                            {isLoading && (
                                <LoaderCircle className="animate-spin" />
                            )}
                            Lưu thay đổi
                        </Button>
                    </div>
                </form>
            </Form>
        </div>
    )
}
