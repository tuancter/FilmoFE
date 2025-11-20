"use client"

import { Tektur } from "next/font/google"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { convertCurrency, gnrAvatarURL } from "@/utils/utils"
import {
    Check,
    Coins,
    Infinity,
    Mars,
    MoveRight,
    Venus,
    VenusAndMars,
    WalletMinimal,
} from "lucide-react"

import { redirect } from "next/navigation"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import Image from "next/image"
import { toast } from "sonner"
import { sendRequest } from "@/utils/fetch.wrapper"
import { Metadata } from "next"

const tektur = Tektur()

export default function PaymentPage() {
    const { data: session } = useSession()
    const user = session?.user
    const [selectedAmount, setSelectedAmount] = useState(0)

    if (!user) {
        redirect("/")
    }

    // lười wrap client nên làm chay tạm
    useEffect(() => {
        document.title = "Filmo - Thanh toán"
    }, [])

    const handPaymentWithBank = () => {
        if (!selectedAmount) {
            toast.warning("Vui lòng chọn số tiền cần nạp !")
            return
        }
        toast.info(
            "Hệ thống đang bảo trì, vui lòng chọn phương thức thanh toán khác !"
        )
    }

    const handPaymentWithMomo = () => {
        if (!selectedAmount) {
            toast.warning("Vui lòng chọn số tiền cần nạp !")
            return
        }
        toast.info(
            "Hệ thống đang bảo trì, vui lòng chọn phương thức thanh toán khác !"
        )
    }

    const handPaymentWithVnPay = async () => {
        if (!selectedAmount) {
            toast.warning("Vui lòng chọn số tiền cần nạp !")
            return
        }

        const res = await sendRequest<
            IResponse<{ redirectUrl: string; message: string }>
        >({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/payments/topup`,
            method: "POST",
            headers: {
                Authorization: `Bearer ${session.accessToken}`,
            },
            body: {
                amount: selectedAmount * 1000,
            },
        })

        if (res.success && res.data) {
            // console.log(res)
            redirect(res.data.redirectUrl)
        } else {
            toast.error(res.message)
        }
    }

    return (
        <div className="border-top relative border border-transparent before:absolute before:top-0 before:right-0 before:left-0 before:h-[calc(100vh-600px)] before:bg-[#219e7f] before:[mask-image:linear-gradient(0deg,transparent_0,black)] before:opacity-30">
            <div className="mt-30">
                <div
                    className={`${tektur.className} text-center text-5xl font-bold`}
                >
                    Nạp Filmo-coin vào tài khoản
                </div>

                <div className="mx-auto mt-10 flex w-fit gap-5">
                    <Avatar className="relative size-20 border-2 border-solid border-neutral-50/80 hover:brightness-90">
                        {user?.avatarURL && (
                            <AvatarImage src={gnrAvatarURL(user?.avatarURL)} />
                        )}
                        <AvatarFallback className="cursor-default bg-neutral-50/20 text-2xl">
                            {user?.displayName.at(0)?.toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                    <div>
                        <div className="flex items-center gap-2">
                            <div className="overflow-hidden">
                                {user?.displayName}
                            </div>
                            <div>
                                {user?.sex === "MALE" && (
                                    <Mars
                                        size={15}
                                        className="text-primary-color"
                                    />
                                )}
                                {user?.sex === "FEMALE" && (
                                    <Venus
                                        size={15}
                                        className="text-primary-color"
                                    />
                                )}
                                {user?.sex === "OTHER" && (
                                    <Infinity
                                        size={15}
                                        className="text-primary-color"
                                    />
                                )}
                                {!user?.sex && (
                                    <VenusAndMars
                                        size={15}
                                        className="text-primary-color"
                                    />
                                )}
                            </div>
                        </div>
                        <div className="mt-2 flex items-center">
                            <div className="flex items-center gap-2">
                                <WalletMinimal size={18} /> Số dư
                            </div>
                            <div className="ml-5 flex items-center gap-1 text-primary-color">
                                {Math.round(user?.balance / 1000)}{" "}
                                <Coins size={18} color="#ffd875" />
                            </div>
                        </div>
                        <Link
                            className="mt-2 flex items-center gap-2 text-[12px]"
                            href={"/user?t=transaction"}
                        >
                            Xem lịch sử nạp
                            <MoveRight size={18} />
                        </Link>
                    </div>
                </div>

                <div className="mx-auto mt-15 mb-30 max-w-[920px]">
                    <h2 className="text-xl font-bold">
                        <span className="text-primary-color">Bước 1: </span>
                        <span>Chọn gói Filmo-coin thích hợp</span>
                    </h2>
                    <div className="mt-8 flex gap-5">
                        {[100, 200, 500, 1000].map((price) => (
                            <div
                                key={price}
                                className={cn(
                                    "flex cursor-pointer flex-col items-center rounded-2xl bg-[linear-gradient(15deg,rgba(53,161,186,.4),rgb(128,129,109))] px-13 py-6 opacity-60 transition-[scale,opacity] duration-500 hover:scale-[1.03] hover:opacity-100",
                                    selectedAmount === price &&
                                        "scale-[1.03] opacity-100"
                                )}
                                onClick={() => setSelectedAmount(price)}
                            >
                                <p
                                    className={cn(
                                        tektur.className,
                                        "flex items-center gap-2 text-xl font-bold"
                                    )}
                                >
                                    Gói {price}{" "}
                                    <Coins size={20} color="#ffd875" />
                                </p>
                                <p className="mt-2 font-bold">
                                    {convertCurrency(price * 1000)}
                                </p>
                                <Button
                                    className={cn(
                                        "mt-3 h-auto cursor-pointer rounded-full border border-solid border-neutral-50/80 bg-transparent p-3 transition-none hover:bg-transparent",
                                        selectedAmount === price &&
                                            "border-transparent p-0"
                                    )}
                                >
                                    {selectedAmount === price && (
                                        <div className="flex h-[26px] w-[26px] rounded-full bg-primary-color text-primary-button-text shadow-[0_6px_6px_2px_#0002] transition-opacity duration-500 starting:opacity-0">
                                            <Check className="m-auto" />
                                        </div>
                                    )}
                                </Button>
                            </div>
                        ))}
                    </div>
                    {!!selectedAmount && (
                        <p className="mt-8 text-center text-base transition-opacity duration-500 starting:opacity-0">
                            Bạn đang chọn gói{" "}
                            <span className="inline-flex items-center gap-2 font-bold text-primary-color">
                                {selectedAmount}{" "}
                                <Coins size={20} color="#ffd875" />
                            </span>{" "}
                            với giá{" "}
                            <span className="text-primary-color">
                                {convertCurrency(selectedAmount * 1000)}
                            </span>
                        </p>
                    )}

                    <h2 className="mt-10 text-xl font-bold">
                        <span className="text-primary-color">Bước 2: </span>
                        <span>Chọn phương thức thanh toán</span>
                    </h2>
                    <div className="mt-8 flex gap-5">
                        {/* Payment with bank */}
                        <div
                            className={cn(
                                "flex max-w-[300px] flex-col items-center rounded-2xl bg-[linear-gradient(15deg,rgba(53,161,186,.4),rgb(128,129,109))] px-10 py-6 opacity-60 transition-[scale,opacity] duration-500 hover:scale-[1.03] hover:opacity-100"
                            )}
                        >
                            <div className="flex gap-3">
                                <div className="rounded-2xl border border-neutral-50/50 p-3">
                                    <Image
                                        src={"/logo/bank.webp"}
                                        alt="logo bank"
                                        width={30}
                                        height={30}
                                    />
                                </div>
                                <p className="text-base font-bold text-white">
                                    Chuyển khoản ngân hàng
                                </p>
                            </div>
                            <Button
                                variant={"outline"}
                                className="mt-8 w-full cursor-pointer text-neutral-800"
                                onClick={handPaymentWithBank}
                            >
                                Chọn
                            </Button>
                        </div>

                        {/* Payment with Momo */}
                        <div
                            className={cn(
                                "flex w-[300px] cursor-pointer flex-col items-center rounded-2xl bg-[linear-gradient(15deg,rgba(53,161,186,.4),rgb(128,129,109))] px-10 py-6 opacity-60 transition-[scale,opacity] duration-500 hover:scale-[1.03] hover:opacity-100"
                            )}
                        >
                            <div className="flex gap-3">
                                <div className="rounded-2xl border border-neutral-50/50 p-3">
                                    <Image
                                        src={"/logo/momo.webp"}
                                        alt="logo Momo"
                                        width={30}
                                        height={30}
                                    />
                                </div>
                                <p className="text-base font-bold text-white">
                                    Thanh toán với Momo
                                </p>
                            </div>
                            <Button
                                variant={"outline"}
                                className="mt-8 w-full cursor-pointer text-neutral-800"
                                onClick={handPaymentWithMomo}
                            >
                                Chọn
                            </Button>
                        </div>

                        {/* Payment with VnPay */}
                        <div
                            className={cn(
                                "flex w-[300px] cursor-pointer flex-col items-center rounded-2xl bg-[linear-gradient(15deg,rgba(53,161,186,.4),rgb(128,129,109))] px-10 py-6 opacity-60 transition-[scale,opacity] duration-500 hover:scale-[1.03] hover:opacity-100"
                            )}
                        >
                            <div className="flex gap-3">
                                <div className="rounded-2xl border border-neutral-50/50 p-3">
                                    <Image
                                        src={
                                            "/logo/vnpay-logo-vinadesign-25-12-57-55.jpg"
                                        }
                                        alt="logo VnPay"
                                        width={30}
                                        height={30}
                                    />
                                </div>
                                <p className="text-base font-bold text-white">
                                    Thanh toán với VnPay
                                </p>
                            </div>
                            <Button
                                variant={"outline"}
                                className="mt-8 w-full cursor-pointer text-neutral-800"
                                onClick={handPaymentWithVnPay}
                            >
                                Chọn
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
