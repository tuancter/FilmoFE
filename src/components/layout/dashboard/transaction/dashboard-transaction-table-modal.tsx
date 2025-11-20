"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
import {
    IconCircleCheckFilled,
    IconClockFilled,
    IconOctagonMinusFilled,
} from "@tabler/icons-react"
import html2canvas_pro from "html2canvas-pro"
import { ClipboardCopy, Download } from "lucide-react"
import { useRef } from "react"
import { toast } from "sonner"

interface Props {
    transactionData: ITransaction
}

export default function DashboardTransactionTableModal({
    transactionData,
}: Props) {
    // ( src: https://www.google.com/search?q=how+to+export+a+part+of+screen+react&rlz=1C5CHFA_enVN1169VN1170&oq=how+to+export+a+part+of+screen+react&gs_lcrp=EgZjaHJvbWUyBggAEEUYOTIHCAEQIRigATIHCAIQIRigATIHCAMQIRiPAjIHCAQQIRiPAtIBCTIwNjU1ajBqN6gCALACAA&sourceid=chrome&ie=UTF-8 )
    // html2canvas k hỗ trọ lab(), dùng bản fork html2canvas_pro thay thế, có thể gỡ bỏ bản non_pro nếu cần
    // Create a ref to the specific element you want to capture
    const captureRef = useRef(null)

    const handleCaptureAndDownload = async () => {
        if (!captureRef.current) {
            return
        }

        // Use html2canvas to convert the element to a canvas
        const canvas = await html2canvas_pro(captureRef.current)

        // Convert the canvas to a data URL (PNG format by default)
        const imageUri = canvas.toDataURL("image/png")

        // Create a link element to trigger the download
        const a = document.createElement("a")
        a.href = imageUri
        a.download = `Giao dịch - ${transactionData.vnPayTxnRef}` // Specify the file name
        a.click() // Trigger the download
    }

    const handleCopyToClipboard = async () => {
        await navigator.clipboard.writeText(JSON.stringify(transactionData))
        toast.success("Đã sao chép vào bảng nhớ tạm !")
    }

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button className="cursor-pointer bg-transparent text-neutral-900 hover:bg-transparent">
                    {transactionData.vnPayTxnRef || "Giao dịch nội bộ"}
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-[700px]!">
                <DialogHeader>
                    <DialogTitle>Thông tin giao dịch</DialogTitle>
                    <DialogDescription>
                        Xem chi tiết thông tin giao dịch (chỉ đọc)
                    </DialogDescription>
                </DialogHeader>
                <div
                    ref={captureRef}
                    className="mt-3 rounded-md border border-base-color/80"
                >
                    <Table>
                        <TableBody>
                            <TableRow className="h-12 hover:bg-white/5">
                                <TableHead>Mã giao dịch:</TableHead>
                                <TableCell className="font-medium">
                                    {transactionData.vnPayTxnRef ||
                                        "Giao dịch nội bộ"}
                                </TableCell>
                            </TableRow>
                            <TableRow className="h-12 hover:bg-white/5">
                                <TableHead>Mã thông tin giao dịch:</TableHead>
                                <TableCell className="font-medium">
                                    {transactionData.vnPayOrderInfo ||
                                        "Giao dịch nội bộ"}
                                </TableCell>
                            </TableRow>
                            <TableRow className="h-12 hover:bg-white/5">
                                <TableHead>Loại giao dịch:</TableHead>
                                <TableCell className="font-medium">
                                    {transactionData.type}
                                </TableCell>
                            </TableRow>
                            <TableRow className="h-12 hover:bg-white/5">
                                <TableHead>Mã phản hồi:</TableHead>
                                <TableCell className="font-medium">
                                    <Badge
                                        variant="outline"
                                        className="flex items-center gap-2"
                                    >
                                        <span className="text-[13px]">
                                            {transactionData.vnPayResponseCode ||
                                                "Chưa hoàn tất"}
                                        </span>
                                    </Badge>
                                </TableCell>
                            </TableRow>
                            <TableRow className="h-12 hover:bg-white/5">
                                <TableHead>Trạng thái:</TableHead>
                                <TableCell className="font-medium">
                                    <Badge
                                        variant="outline"
                                        className="flex items-center gap-2"
                                    >
                                        {transactionData.status ===
                                        "SUCCESS" ? (
                                            <>
                                                <IconCircleCheckFilled className="text-green-400" />
                                                <span>Thành công</span>
                                            </>
                                        ) : transactionData.status ===
                                          "PENDING" ? (
                                            <>
                                                <IconClockFilled className="text-blue-400" />
                                                <span>Đang xử lý</span>
                                            </>
                                        ) : (
                                            <>
                                                <IconOctagonMinusFilled className="text-red-400" />
                                                <span>Thất bại</span>
                                            </>
                                        )}
                                    </Badge>
                                </TableCell>
                            </TableRow>
                            <TableRow className="h-12 hover:bg-white/5">
                                <TableHead>Số tiền giao dịch:</TableHead>
                                <TableCell className="font-medium">
                                    {convertCurrency(transactionData.amount)}
                                </TableCell>
                            </TableRow>
                            <TableRow className="h-12 hover:bg-white/5">
                                <TableHead>
                                    Số dư trước / sau giao dịch:
                                </TableHead>
                                <TableCell className="font-medium">
                                    {`${convertCurrency(transactionData.beforeBalance)} / ${convertCurrency(transactionData.afterBalance)}`}
                                </TableCell>
                            </TableRow>
                            <TableRow className="h-12 hover:bg-white/5">
                                <TableHead>Thời gian thực hiện:</TableHead>
                                <TableCell className="font-medium">
                                    {new Date(
                                        transactionData.createdAt
                                    ).toLocaleString("vn")}
                                </TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </div>
                <div className="flex gap-2">
                    <Button onClick={handleCopyToClipboard}>
                        <ClipboardCopy /> Sao chép vào clipboard dưới dạng JSON
                    </Button>
                    <Button onClick={handleCaptureAndDownload}>
                        <Download /> Tải về dưới dạng ảnh
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
