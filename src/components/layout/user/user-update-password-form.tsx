"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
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
import { Dispatch, SetStateAction, useState } from "react"
import { Check, Eye, EyeOff, LoaderCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { sendRequest } from "@/utils/fetch.wrapper"
import PasswordStrengthBar from "../auth/password-strength-bar"
import { useSession } from "next-auth/react"

const formSchema = z.object({
    currentPassword: z.string().min(1, {
        message: "Vui lòng nhập mật khẩu cũ !",
    }),
    password: z.stringFormat(
        "password",
        /* 
            ( src: https://stackoverflow.com/questions/19605150/regex-for-password-must-contain-at-least-eight-characters-at-least-one-number-a )
            At least one upper case English letter, (?=.*?[A-Z])
            At least one lower case English letter, (?=.*?[a-z])
            At least one digit, (?=.*?[0-9])
            At least one special character, (?=.*?[#?!@$%^&*-])
            Minimum eight in length .{8,} (with the anchors) 
        */
        /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/,
        { error: "Mật khẩu chưa mới đạt yêu cầu !" }
    ),
})

interface Props {
    setIsChangePasswordModalOpen: Dispatch<SetStateAction<boolean>>
}

export default function UserUpdatePasswordForm({
    setIsChangePasswordModalOpen,
}: Props) {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)
    const [isShowOldPassword, setIsShowOldPassword] = useState(false)
    const [isShowPassword, setIsShowPassword] = useState(false)
    const { data: session } = useSession()

    if (!session) {
        redirect("/")
    }

    // 1. Define your form.
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            currentPassword: "",
            password: "",
        },
    })

    // 2. Define a submit handler.
    async function onSubmit(values: z.infer<typeof formSchema>) {
        // Do something with the form values.
        // ✅ This will be type-safe and validated.
        // console.log(values)

        setIsLoading(true)
        const res = await sendRequest<IResponse<null>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/users/profile/password`,
            method: "PUT",
            headers: { Authorization: `Bearer ${session!.accessToken}` },
            body: {
                oldPassword: values.currentPassword,
                newPassword: values.password,
            },
        })

        if (res.success) {
            setIsChangePasswordModalOpen(false)
            setIsLoading(false)
            toast.success(res.message)
        } else {
            setIsLoading(false)
            toast.error(res.message)
        }
    }

    /**
        At least one upper case English letter, (?=.*?[A-Z])
        At least one lower case English letter, (?=.*?[a-z])
        At least one digit, (?=.*?[0-9])
        At least one special character, (?=.*?[#?!@$%^&*-])
        Minimum eight in length .{8,} (with the anchors) 
     */
    const currentPassword = form.watch("password")
    const validPassword = {
        hasUpperCase: /[A-Z]/.test(currentPassword),
        hasLowerCase: /[a-z]/.test(currentPassword),
        hasNumber: /[0-9]/.test(currentPassword),
        hasSpecialChar: /[#?!@$%^&*-]/.test(currentPassword),
        hasMinLength: currentPassword.length >= 8,
    }

    // K hiểu sao mình nghĩ ra quả chí mạng này ( hơi chí mạng )
    const passwordStrength =
        (Object.values(validPassword).reduce(
            (accumulator, value) => (value ? accumulator + 1 : accumulator),
            0
        ) /
            5) *
        100

    return (
        <Form {...form}>
            <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="mt-2 space-y-8"
            >
                <FormField
                    control={form.control}
                    name="currentPassword"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Mật khẩu cũ</FormLabel>
                            <div className="relative">
                                <FormControl>
                                    {isShowOldPassword ? (
                                        <Input
                                            key={1}
                                            autoComplete="current-password"
                                            type="text"
                                            {...field}
                                            className="transition-all duration-500 starting:opacity-75"
                                        />
                                    ) : (
                                        <Input
                                            key={0}
                                            autoComplete="current-password"
                                            type="password"
                                            {...field}
                                            className="transition-all duration-500 starting:opacity-75"
                                        />
                                    )}
                                </FormControl>
                                <div
                                    className="absolute top-1/2 right-2.5 -translate-y-1/2"
                                    onClick={() =>
                                        setIsShowOldPassword((s) => !s)
                                    }
                                >
                                    {isShowOldPassword ? (
                                        <EyeOff className="transition-all duration-500 starting:scale-75 starting:opacity-25" />
                                    ) : (
                                        <Eye className="transition-all duration-500 starting:scale-75 starting:opacity-25" />
                                    )}
                                </div>
                            </div>
                            {/* <FormDescription>
                                        This is your public display name.
                                    </FormDescription> */}
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Mật khẩu mới</FormLabel>
                            <div className="relative">
                                <FormControl>
                                    {isShowPassword ? (
                                        <Input
                                            key={1}
                                            autoComplete="current-password"
                                            type="text"
                                            {...field}
                                            className="transition-all duration-500 starting:opacity-75"
                                        />
                                    ) : (
                                        <Input
                                            key={0}
                                            autoComplete="current-password"
                                            type="password"
                                            {...field}
                                            className="transition-all duration-500 starting:opacity-75"
                                        />
                                    )}
                                </FormControl>
                                <div
                                    className="absolute top-1/2 right-2.5 -translate-y-1/2"
                                    onClick={() => setIsShowPassword((s) => !s)}
                                >
                                    {isShowPassword ? (
                                        <EyeOff className="transition-all duration-500 starting:scale-75 starting:opacity-25" />
                                    ) : (
                                        <Eye className="transition-all duration-500 starting:scale-75 starting:opacity-25" />
                                    )}
                                </div>
                            </div>
                            <FormDescription>
                                {currentPassword.length > 0 && (
                                    <PasswordStrengthBar
                                        value={passwordStrength}
                                        className="transition-all duration-300 starting:scale-95 starting:opacity-50"
                                    />
                                )}
                                <p className="mt-2 text-neutral-50/70">
                                    Mật khẩu mới phải bao gồm:
                                </p>
                                <ul className="mt-0.5 *:flex *:gap-2 *:transition-colors *:duration-500">
                                    <li
                                        className={cn(
                                            validPassword.hasUpperCase &&
                                                "text-green-400"
                                        )}
                                    >
                                        Ít nhất 1 chữ hoa [A-Z]
                                        {validPassword.hasUpperCase && (
                                            <Check className="w-4 transition-opacity duration-500 starting:opacity-50" />
                                        )}
                                    </li>
                                    <li
                                        className={cn(
                                            validPassword.hasLowerCase &&
                                                "text-green-400"
                                        )}
                                    >
                                        Ít nhất 1 chữ thường [a-z]
                                        {validPassword.hasLowerCase && (
                                            <Check className="w-4 transition-opacity duration-500 starting:opacity-50" />
                                        )}
                                    </li>
                                    <li
                                        className={cn(
                                            validPassword.hasNumber &&
                                                "text-green-400"
                                        )}
                                    >
                                        Ít nhất 1 chữ số [0-9]
                                        {validPassword.hasNumber && (
                                            <Check className="w-4 transition-opacity duration-500 starting:opacity-50" />
                                        )}
                                    </li>
                                    <li
                                        className={cn(
                                            validPassword.hasSpecialChar &&
                                                "text-green-400"
                                        )}
                                    >
                                        Ít nhất 1 ký tự đặc biệt [#?!@$%^&*-]
                                        {validPassword.hasSpecialChar && (
                                            <Check className="w-4 transition-opacity duration-500 starting:opacity-50" />
                                        )}
                                    </li>
                                    <li
                                        className={cn(
                                            validPassword.hasMinLength &&
                                                "text-green-400"
                                        )}
                                    >
                                        Ít nhất 8 ký tự
                                        {validPassword.hasMinLength && (
                                            <Check className="w-4 transition-opacity duration-500 starting:opacity-50" />
                                        )}
                                    </li>
                                </ul>
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-primary-color font-bold text-primary-button-text hover:bg-primary-color-hover"
                >
                    {isLoading && <LoaderCircle className="animate-spin" />}
                    Đổi mật khẩu
                </Button>
            </form>
        </Form>
    )
}
