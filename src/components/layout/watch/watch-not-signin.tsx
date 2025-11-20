"use client"

import { useAuthModal } from "@/components/provider/auth.modal.provider"
import { Button } from "@/components/ui/button"
import { useEffect } from "react"
import { toast } from "sonner"

export default function WatchNotSignin() {
    const { isAuthModalOpen, setIsAuthModalOpen } = useAuthModal()

    useEffect(() => {
        setIsAuthModalOpen(true)
        toast.warning("Vui lòng đăng nhập để xem phim !")
    }, [])

    return (
        <div className="border border-transparent px-5">
            <div className="mt-10 flex h-[770px]">
                <div className="m-auto">
                    Vui lòng{" "}
                    <Button
                        className="h-auto cursor-pointer bg-transparent p-0 text-primary-color hover:bg-transparent"
                        onClick={() => setIsAuthModalOpen(true)}
                    >
                        đăng nhập
                    </Button>{" "}
                    để xem phim
                </div>
            </div>
        </div>
    )
}
