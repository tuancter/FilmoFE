"use client"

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
import { CirclePlus } from "lucide-react"
import DashboardUserTableAddForm from "./dashboard-user-table-add-form"
import { Dispatch, SetStateAction, useState } from "react"

interface Props {
    setAddedRows: Dispatch<SetStateAction<string[]>>
}

export default function DashboardUserTableAdd({ setAddedRows }: Props) {
    const [isModalOpen, setIsModalOpen] = useState(false)

    return (
        <Dialog
            open={isModalOpen}
            onOpenChange={() => setIsModalOpen((c) => !c)}
        >
            <DialogTrigger asChild>
                <Button>
                    <CirclePlus />
                    Thêm
                </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[600px] overflow-y-auto border-none sm:max-w-[425px] [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:bg-neutral-500">
                <DialogHeader>
                    <DialogTitle>Thêm người dùng</DialogTitle>
                    <DialogDescription className="sr-only">
                        Make changes to your profile here. Click save when
                        you&apos;re done.
                    </DialogDescription>
                </DialogHeader>
                <DashboardUserTableAddForm
                    setIsModalOpen={setIsModalOpen}
                    setAddedRows={setAddedRows}
                />
            </DialogContent>
        </Dialog>
    )
}
