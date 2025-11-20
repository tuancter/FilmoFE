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
import { FcGoogle } from "react-icons/fc"
import { VscGithubInverted } from "react-icons/vsc"

import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Dispatch, SetStateAction, useState } from "react"
import { Divide, Eye, EyeOff, LoaderCircle } from "lucide-react"

const formSchema = z.object({
    username: z.string().min(1, {
        message: "Tên đăng nhập không được để trống !",
    }),
    password: z.string().min(1, {
        message: "Mật khẩu không được để trống !",
    }),
})

interface Props {
    setIsSignInModal: Dispatch<SetStateAction<boolean>>
}

export default function SignInForm({ setIsSignInModal }: Props) {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)
    const [isShowPassword, setIsShowPassword] = useState(false)

    // 1. Define your form.
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            username: "",
            password: "",
        },
    })

    // 2. Define a submit handler.
    async function onSubmit(values: z.infer<typeof formSchema>) {
        // Do something with the form values.
        // ✅ This will be type-safe and validated.
        // console.log(values)

        setIsLoading(true)

        const res = await signIn("credentials", {
            username: values.username,
            password: values.password,
            redirect: false,
        })

        if (res && res.ok) {
            setIsLoading(false)
            toast.success("Đăng nhập thành công !")
            router.refresh()
        } else {
            setIsLoading(false)
            toast.error(res?.error)
        }
    }

    const handleForgotPassword = () => {
        toast.warning(
            "Tạm thời chưa triển khai tính năng này, vui lòng liên hệ 'noone.whos024@gmail.com' để được hỗ trợ"
        )
    }

    return (
        <div className="animate-slide-in-left">
            <Form {...form}>
                <div className="text-neutral-50/80">
                    <h2 className="text-[20px] font-bold">Đăng nhập</h2>
                    <p className="mt-3 text-[14px]">
                        Nếu bạn chưa có tài khoản,{" "}
                        <span
                            className="cursor-pointer text-primary-text hover:underline"
                            onClick={() => setIsSignInModal(false)}
                        >
                            đăng ký ngay
                        </span>
                    </p>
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
                                        <Input
                                            autoComplete="username"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem className="mb-5">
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
                                            onClick={() =>
                                                setIsShowPassword((s) => !s)
                                            }
                                        >
                                            {isShowPassword ? (
                                                <EyeOff className="transition-all duration-500 starting:scale-75 starting:opacity-25" />
                                            ) : (
                                                <Eye className="transition-all duration-500 starting:scale-75 starting:opacity-25" />
                                            )}
                                        </div>
                                    </div>
                                    <FormDescription>
                                        <span
                                            className="cursor-pointer hover:text-neutral-300/80"
                                            onClick={handleForgotPassword}
                                        >
                                            Quên mật khẩu?
                                        </span>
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
                            {isLoading && (
                                <LoaderCircle className="animate-spin" />
                            )}
                            Đăng nhập
                        </Button>
                        <div className="flex items-center justify-between gap-3">
                            <div className="h-px flex-1 bg-neutral-50/80"></div>
                            <span>HOẶC TIẾP TỤC VỚI</span>
                            <div className="h-px flex-1 bg-neutral-50/80"></div>
                        </div>
                        <div className="flex gap-3">
                            <Button
                                type="button"
                                className="flex-1"
                                onClick={() => {
                                    signIn("google")
                                }}
                            >
                                <FcGoogle />
                                Google
                            </Button>
                            <Button
                                type="button"
                                className="flex-1"
                                onClick={() => signIn("github")}
                            >
                                <VscGithubInverted />
                                Github
                            </Button>
                        </div>
                    </form>
                </div>
            </Form>
        </div>
    )
}
