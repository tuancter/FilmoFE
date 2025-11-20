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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import DashboardUserTableModalForm from "./dashboard-user-table-modal-form"
import { useState } from "react"

interface Props {
    userData: IUser
}

export default function DashboardUserTableModal({ userData }: Props) {
    const [isModalOpen, setIsModalOpen] = useState(false)

    return (
        <Dialog
            open={isModalOpen}
            onOpenChange={() => setIsModalOpen((c) => !c)}
        >
            <DialogTrigger asChild>
                <Button className="cursor-pointer bg-transparent pl-0 text-neutral-900 hover:bg-transparent">
                    {userData.displayName}
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Thông tin người dùng</DialogTitle>
                    <DialogDescription>
                        Xem chi tiết và cập nhật thông tin người dùng. Nhấn lưu
                        để hoàn tất các thay đổi.
                    </DialogDescription>
                </DialogHeader>
                <DashboardUserTableModalForm
                    userData={userData}
                    setIsModalOpen={setIsModalOpen}
                />
            </DialogContent>
        </Dialog>
    )
}
