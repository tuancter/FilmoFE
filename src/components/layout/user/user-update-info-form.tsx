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

import { redirect, useRouter } from "next/navigation"
import { toast } from "sonner"
import { useState } from "react"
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
import { useSession } from "next-auth/react"
import { Textarea } from "@/components/ui/textarea"
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import UserUpdatePasswordForm from "./user-update-password-form"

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
}

export default function UserUpdateInfoForm({ className }: Props) {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)
    const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] =
        useState(false)
    // const [isShowPassword, setIsShowPassword] = useState(false)
    const { data: session, update } = useSession()
    const user = session?.user

    if (!session || !user) {
        redirect("/")
    }

    // 1. Define your form.
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            email: user.email,
            displayName: user.displayName,
            bio: user.bio || "",
            sex: user.sex || "",
        },
    })

    // 2. Define a submit handler.
    async function onSubmit(values: z.infer<typeof formSchema>) {
        // Do something with the form values.
        // ✅ This will be type-safe and validated.
        console.log(values)

        setIsLoading(true)
        const res = await sendRequest<IResponse<IUser>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/users/profile`,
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
            update(res.data)
            toast.success(res.message)
        } else {
            setIsLoading(false)
            toast.error(res.message)
        }
    }

    return (
        <div className={cn(className)}>
            <Form {...form}>
                <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-6 text-neutral-50/80"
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
                                        className="h-auto border-neutral-50/10 py-2.5 disabled:bg-[#ffffff05] disabled:text-neutral-50 disabled:opacity-100"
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
                                        className="h-auto border-neutral-50/10 py-2.5"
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
                                        placeholder="Mô tả ngắn về bạn..."
                                        className="min-h-[120px] border-neutral-50/10"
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
                                                    className="bg-neutral-50/70 **:h-full **:w-full **:fill-blue-600 **:text-blue-600"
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
                    <Button
                        type="submit"
                        disabled={isLoading}
                        className="mt-3 h-auto bg-primary-color px-5 py-2.5 text-primary-button-text hover:bg-primary-color-hover"
                    >
                        {isLoading && <LoaderCircle className="animate-spin" />}
                        Cập nhật
                    </Button>
                </form>
            </Form>
            <div className="mt-10">
                <span className="text-base-color">Đổi mật khẩu, nhấn vào </span>
                <Dialog
                    open={isChangePasswordModalOpen}
                    onOpenChange={() => setIsChangePasswordModalOpen((c) => !c)}
                >
                    <DialogTrigger asChild>
                        <span className="cursor-pointer text-primary-color">
                            đây
                        </span>
                    </DialogTrigger>
                    <DialogContent className="border-none bg-bg-2 text-neutral-50/80 sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle className="text-center">
                                Đổi mật khẩu
                            </DialogTitle>
                            <DialogDescription className="hidden">
                                Nếu bạn quên mật khẩu cũ, liên hệ admin để được
                                hỗ trợ
                            </DialogDescription>
                        </DialogHeader>
                        <UserUpdatePasswordForm
                            setIsChangePasswordModalOpen={
                                setIsChangePasswordModalOpen
                            }
                        />
                    </DialogContent>
                </Dialog>
            </div>
        </div>
    )
}
