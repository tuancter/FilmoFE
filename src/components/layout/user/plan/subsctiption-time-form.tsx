"use client"

import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableFooter,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { sendRequest } from "@/utils/fetch.wrapper"
import { useSession } from "next-auth/react"
import { toast } from "sonner"
import { redirect, useRouter } from "next/navigation"
import { convertCurrency, sleep } from "@/utils/utils"
import { useQueryClient } from "@tanstack/react-query"

const discountMap = [
    { months: 1, discountPercent: 0 },
    { months: 3, discountPercent: 10 },
    { months: 6, discountPercent: 15 },
    { months: 12, discountPercent: 20 },
]

interface Props {
    subscriptionData: ISubscriptionPlan
}

export default function SubscriptionTimeForm({ subscriptionData }: Props) {
    const [selectedMonths, setSelectedMonths] = useState("1")
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<
        "wallet" | "vnpay"
    >("wallet")
    const router = useRouter()
    const queryClient = useQueryClient()
    const { data: session, update } = useSession()
    const user = session?.user

    if (!session || !user) {
        return "Nếu thấy dòng này -> bug logic"
    }

    const currentDiscountPercent = discountMap.find(
        (discountItem) => discountItem.months === +selectedMonths
    )?.discountPercent

    if (currentDiscountPercent === undefined) {
        return "Nếu thấy dòng này -> bug logic"
    }

    const handlePayment = async () => {
        if (selectedPaymentMethod === "wallet") {
            const res = await sendRequest<IResponse<ISubscription>>({
                url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/subscriptions/purchase`,
                method: "POST",
                headers: {
                    Authorization: `Bearer ${session.accessToken}`,
                },
                body: {
                    planId: subscriptionData.id,
                    months: selectedMonths, // có s:)))
                    useWallet: true,
                },
            })

            console.log(res)
            debugger

            const newInfo = await sendRequest<IResponse<IUser>>({
                url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/users/profile`,
                method: "GET",
                headers: {
                    Authorization: `Bearer ${session.accessToken}`,
                },
            }).then((res) => res.data)

            if (res && res.success && newInfo) {
                update(newInfo)
                toast.success(
                    "Đã đăng ký gói thành công!, bạn sẽ được chuyển hướng về trang chủ sau 3s"
                )
                queryClient.invalidateQueries({ queryKey: ["notification"] })
                await sleep(3000)
                redirect("/")
            } else {
                toast.error(res.message) // đáng lẽ cần catch thêm lỗi get info nhưng thôi kệ
            }
        }
        if (selectedPaymentMethod === "vnpay") {
            const res = await sendRequest<
                IResponse<{ redirectUrl: string; message: string }>
            >({
                url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/payments/vnpay/create`,
                method: "POST",
                headers: {
                    Authorization: `Bearer ${session.accessToken}`,
                },
                queryParams: {
                    planId: subscriptionData.id,
                    months: selectedMonths,
                },
            })

            if (res.success && res.data) {
                // console.log(res)
                router.push(res.data.redirectUrl)
            } else {
                toast.error(res.message)
            }
        }
    }

    return (
        <div>
            <p className="text-xl font-bold">
                Tên gói: {subscriptionData.code}
            </p>
            <p className="mt-2 font-semibold">
                Giá gói / tháng: {subscriptionData.pricePerMonth / 1000}K
            </p>
            <p className="mt-5 text-base-color">
                Chọn thời hạn bạn muốn đăng ký:
            </p>
            <Select
                value={selectedMonths}
                onValueChange={(value) => setSelectedMonths(value)}
            >
                <SelectTrigger className="mt-2 w-[215px]">
                    <SelectValue placeholder="1 tháng" />
                </SelectTrigger>
                <SelectContent>
                    <SelectGroup>
                        <SelectItem value="1">1 tháng</SelectItem>
                        <SelectItem value="3">3 tháng</SelectItem>
                        <SelectItem value="6">6 tháng</SelectItem>
                        <SelectItem value="12">12 tháng</SelectItem>
                    </SelectGroup>
                </SelectContent>
            </Select>

            <Table className="mt-3">
                <TableCaption>Mua càng nhiều, ưu đãi càng nhiều</TableCaption>
                <TableHeader>
                    <TableRow className="*:text-inherit hover:bg-transparent">
                        <TableHead className="w-[100px]">Số tháng</TableHead>
                        <TableHead>Mức chiết khấu</TableHead>
                        <TableHead>Tiết kiệm</TableHead>
                        <TableHead className="text-right">
                            Giá sau ưu đãi
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {discountMap.map((discountItem) => (
                        <TableRow
                            className={cn(
                                "cursor-pointer hover:bg-neutral-50/5",
                                +selectedMonths === discountItem.months &&
                                    "bg-neutral-50/10"
                            )}
                            key={discountItem.months}
                            onClick={() =>
                                setSelectedMonths(discountItem.months + "")
                            }
                        >
                            <TableCell className="font-medium">
                                {discountItem.months}
                            </TableCell>
                            <TableCell>
                                {discountItem.discountPercent} %
                            </TableCell>
                            <TableCell>
                                {convertCurrency(
                                    (subscriptionData.pricePerMonth *
                                        discountItem.months *
                                        discountItem.discountPercent) /
                                        100
                                )}
                            </TableCell>
                            <TableCell className="text-right">
                                {convertCurrency(
                                    (subscriptionData.pricePerMonth *
                                        discountItem.months *
                                        (100 - discountItem.discountPercent)) /
                                        100
                                )}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>

            <p className="mt-5 text-base-color">Chọn phương thức thanh toán:</p>
            <RadioGroup
                className="mt-2 flex gap-5! *:w-auto"
                value={selectedPaymentMethod}
                onValueChange={(value: "wallet" | "vnpay") =>
                    setSelectedPaymentMethod(value)
                }
            >
                <div className="flex items-center space-x-2">
                    <RadioGroupItem
                        value="wallet"
                        id="option-one"
                        className="bg-neutral-50/70 **:h-full **:w-full **:fill-blue-600 **:text-blue-600"
                    />
                    <Label htmlFor="option-one">Số dư tài khoản</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <RadioGroupItem
                        value="vnpay"
                        id="option-two"
                        className="bg-neutral-50/70 **:h-full **:w-full **:fill-blue-600 **:text-blue-600"
                    />
                    <Label htmlFor="option-two">VnPay</Label>
                </div>
            </RadioGroup>

            <div className="mt-8 flex items-center justify-between">
                <p className="text-xl">
                    Tổng tiền ước tính:{" "}
                    <span className="text-primary-color">
                        {convertCurrency(
                            (subscriptionData.pricePerMonth *
                                +selectedMonths *
                                (100 - currentDiscountPercent)) /
                                100
                        )}
                    </span>
                </p>
                <Button
                    className="cursor-pointer bg-primary-color text-primary-button-text hover:bg-primary-color-hover"
                    onClick={handlePayment}
                >
                    Thanh toán
                </Button>
            </div>
        </div>
    )
}
