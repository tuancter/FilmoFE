"use client"

import SimpleLoading from "@/components/shared/simple-loading"
import { sendRequest } from "@/utils/fetch.wrapper"
import { CircleCheckBig } from "lucide-react"
import { useSession } from "next-auth/react"
import { notFound, useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"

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
import { convertCurrency } from "@/utils/utils"
import Link from "next/link"

export default function ReturnPage({
    params,
    searchParams,
}: {
    params: Promise<{ slug: string }>
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const { data: session, update } = useSession()
    const searchParam = useSearchParams()
    const [transactionData, setTransactionData] = useState<ITransaction | null>(
        null
    )

    // lười wrap client nên làm chay tạm
    useEffect(() => {
        document.title = "Filmo - Kết quả giao dịch"
    }, [])

    const requestPaymentParams = searchParam.toString()
    if (!requestPaymentParams || !session) {
        notFound()
    }

    useEffect(() => {
        ;(async () => {
            const transactionData = await sendRequest<IResponse<ITransaction>>({
                url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/payments/vnpay/return?${requestPaymentParams}`,
                method: "GET",
            }).then((res) => res.data)

            const newInfo = await sendRequest<IResponse<IUser>>({
                url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/users/profile`,
                method: "GET",
                headers: {
                    Authorization: `Bearer ${session.accessToken}`,
                },
            }).then((res) => res.data)

            if (!transactionData || !newInfo) {
                return (
                    <div className="border-top border border-transparent before:absolute before:top-0 before:right-0 before:left-0 before:h-[calc(100vh-600px)] before:bg-[#9e2142] before:[mask-image:linear-gradient(0deg,transparent_0,black)] before:opacity-30">
                        <h1 className="mt-30 h-[203px] text-center text-2xl font-bold">
                            Đã có lỗi xảy ra, vui lòng thử lại
                        </h1>
                    </div>
                )
            }

            setTransactionData(transactionData)
            update(newInfo)
        })()
    }, [])

    if (!transactionData) {
        return (
            <div className="border-top border border-transparent before:absolute before:top-0 before:right-0 before:left-0 before:h-[calc(100vh-600px)] before:bg-[#9e2142] before:[mask-image:linear-gradient(0deg,transparent_0,black)] before:opacity-30">
                <SimpleLoading className="mt-30 h-[203px]" />
            </div>
        )
    }

    return (
        <div className="border-top border border-transparent before:absolute before:top-0 before:right-0 before:left-0 before:h-[calc(100vh-600px)] before:bg-[#9e2142] before:[mask-image:linear-gradient(0deg,transparent_0,black)] before:opacity-30">
            <div className="mt-45 flex flex-col items-center">
                <div className="text-green-400">
                    <CircleCheckBig size={80} />
                </div>

                {transactionData.type === "TOPUP" && (
                    <h1 className="mt-3 text-2xl font-bold">
                        Nạp tiền vào ví thành công
                    </h1>
                )}
                {transactionData.type === "SUBSCRIPTION_PURCHASE" && (
                    <h1 className="mt-3 text-2xl font-bold">
                        Mua gói thành công
                    </h1>
                )}
                {transactionData.type === "REFUND" && (
                    <h1 className="mt-3 text-2xl font-bold">
                        Hoàn tiền thành công
                    </h1>
                )}

                <p className="mt-10">Thông tin chi tiết giao dịch</p>
                <Table className="mx-auto mt-5 mb-50 max-w-1/2 rounded-2xl border border-base-color">
                    <TableCaption>
                        Bạn có thể kiểm tra lịch sử giao dịch tại{" "}
                        <Link
                            href="/user?t=transaction"
                            className="text-primary-color"
                        >
                            đây
                        </Link>
                    </TableCaption>
                    <TableBody className="">
                        <TableRow className="h-12 hover:bg-white/5">
                            <TableHead className="text-neutral-50/90">
                                Mã giao dịch
                            </TableHead>
                            <TableCell className="font-medium">
                                {transactionData.vnPayTxnRef}
                            </TableCell>
                        </TableRow>
                        <TableRow className="h-12 hover:bg-white/5">
                            <TableHead className="text-neutral-50/90">
                                Loại giao dịch
                            </TableHead>
                            <TableCell className="font-medium">
                                {transactionData.type}
                            </TableCell>
                        </TableRow>
                        <TableRow className="h-12 hover:bg-white/5">
                            <TableHead className="text-neutral-50/90">
                                Trạng thái
                            </TableHead>
                            <TableCell className="font-medium">
                                {transactionData.status === "SUCCESS" &&
                                    "Thành công"}
                            </TableCell>
                        </TableRow>
                        <TableRow className="h-12 hover:bg-white/5">
                            <TableHead className="text-neutral-50/90">
                                Số tiền giao dịch
                            </TableHead>
                            <TableCell className="font-medium">
                                {convertCurrency(transactionData.amount)}
                            </TableCell>
                        </TableRow>
                        <TableRow className="h-12 hover:bg-white/5">
                            <TableHead className="text-neutral-50/90">
                                Thời gian thực hiện
                            </TableHead>
                            <TableCell className="font-medium">
                                {new Date(
                                    transactionData.createdAt
                                ).toLocaleString("vi")}
                            </TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
