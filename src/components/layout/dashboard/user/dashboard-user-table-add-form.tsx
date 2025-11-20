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

import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Dispatch, SetStateAction, useState } from "react"
import { Check, Eye, EyeOff, LoaderCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { sendRequest } from "@/utils/fetch.wrapper"
import { JWT } from "next-auth/jwt"
import PasswordStrengthBar from "../../auth/password-strength-bar"
import { sleep } from "@/utils/utils"
import { revalidateUsersTag } from "@/app/server_function/action"

const formSchema = z.object({
    username: z.string().min(1, {
        message: "Tên đăng nhập không được để trống !",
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
        { error: "Mật khẩu chưa đạt yêu cầu !" }
    ),
    email: z.email("Email không đúng định dạng !"),
    displayName: z.string().min(4, {
        message: "Tên hiển thị phải dài hơn 4 ký tự !",
    }),
})

interface Props {
    setIsModalOpen: Dispatch<SetStateAction<boolean>>
    setAddedRows: Dispatch<SetStateAction<string[]>>
}

export default function DashboardUserTableAddForm({
    setIsModalOpen,
    setAddedRows,
}: Props) {
    const [isShowPassword, setIsShowPassword] = useState(false)

    // 1. Define your form.
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            username: "",
            password: "",
            email: "",
            displayName: "",
        },
    })

    // 2. Define a submit handler.
    async function onSubmit(values: z.infer<typeof formSchema>) {
        // Do something with the form values.
        // ✅ This will be type-safe and validated.
        // console.log(values)

        // debugger
        const res = await sendRequest<IResponse<JWT>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/register`,
            method: "POST",
            body: {
                username: values.username,
                password: values.password,
                email: values.email,
                displayName: values.displayName,
            },
        })

        if (res.success && res.data) {
            setIsModalOpen(false)
            await sleep(100) // tránh flick modal
            revalidateUsersTag()
            setAddedRows([res.data.user.id])
            toast.success("Thêm người dùng thành công !")
        } else {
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
                className="mt-5 space-y-8"
            >
                <FormField
                    control={form.control}
                    name="username"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Tên đăng nhập</FormLabel>
                            <FormControl>
                                <Input autoComplete="username" {...field} />
                            </FormControl>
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
                            <FormLabel>Mật khẩu</FormLabel>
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
                            <FormDescription className="text-neutral-800">
                                {currentPassword.length > 0 && (
                                    <PasswordStrengthBar
                                        value={passwordStrength}
                                        className="transition-all duration-300 starting:scale-95 starting:opacity-50"
                                    />
                                )}
                                <p className="mt-2">Mật khẩu phải bao gồm:</p>
                                <ul className="mt-0.5 *:flex *:gap-2 *:transition-colors *:duration-500">
                                    <li
                                        className={cn(
                                            validPassword.hasUpperCase &&
                                                "text-green-500"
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
                                                "text-green-500"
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
                                                "text-green-500"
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
                                                "text-green-500"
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
                                                "text-green-500"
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
                <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                                <Input autoComplete="email" {...field} />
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
                            <FormLabel>Tên hiển thị</FormLabel>
                            <FormControl>
                                <Input autoComplete="name" {...field} />
                            </FormControl>
                            <FormDescription>
                                Tên sẽ được hiển thị công khai
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <Button type="submit" className="w-full">
                    Thêm người dùng
                </Button>
            </form>
        </Form>
    )
}
