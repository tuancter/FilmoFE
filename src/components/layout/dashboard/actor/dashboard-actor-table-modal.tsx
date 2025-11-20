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
import DashboardActorTableModalForm from "./dashboard-actor-table-modal-form"
import { useState } from "react"

interface Props {
    actorData: IActor
}

export default function DashboardActorTableModal({ actorData }: Props) {
    const [isModalOpen, setIsModalOpen] = useState(false)

    return (
        <Dialog
            open={isModalOpen}
            onOpenChange={() => setIsModalOpen((c) => !c)}
        >
            <DialogTrigger asChild>
                <Button className="cursor-pointer bg-transparent pl-0 text-neutral-900 hover:bg-transparent">
                    {actorData.name}
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Thông tin diễn viên</DialogTitle>
                    <DialogDescription>
                        Xem chi tiết và cập nhật thông tin diễn viên. Nhấn lưu
                        để hoàn tất các thay đổi.
                    </DialogDescription>
                </DialogHeader>
                <DashboardActorTableModalForm
                    actorData={actorData}
                    setIsModalOpen={setIsModalOpen}
                />
            </DialogContent>
        </Dialog>
    )
}
