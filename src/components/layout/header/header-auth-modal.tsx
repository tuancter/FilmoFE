import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { User } from "lucide-react"
import Image from "next/image"
import SignInForm from "../auth/signin-form"
import { useState } from "react"
import SignUpForm from "../auth/signup-form"
import { useAuthModal } from "@/components/provider/auth.modal.provider"

interface Props {
    className?: string
}

export default function HeaderAuthModal({ className }: Props) {
    const { isAuthModalOpen, setIsAuthModalOpen } = useAuthModal()
    const [isSignInModal, setIsSignInModal] = useState(true)

    return (
        <div className={className}>
            <Dialog
                open={isAuthModalOpen}
                onOpenChange={() => {
                    setIsSignInModal(true)
                    setIsAuthModalOpen((c) => !c)
                }}
            >
                <form>
                    <DialogTrigger asChild>
                        <Button
                            variant="outline"
                            className="bg-neutral-50/80 text-neutral-900/80 hover:bg-neutral-50/90"
                        >
                            <User />
                            Đăng nhập
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="overflow-hidden border-none p-0 **:data-[slot=dialog-close]:text-neutral-50/80! sm:max-w-[900px]">
                        <DialogHeader hidden>
                            <DialogTitle>Sign in</DialogTitle>
                            <DialogDescription>Sign in modal</DialogDescription>
                        </DialogHeader>
                        <div className="flex h-[600px]">
                            <div className="relative flex-1">
                                {/* đổi sang img thường cho lành, Next Image lazy load nên flash khá khó chịu */}
                                <img
                                    src="/poster/poster.jpg"
                                    alt="poster"
                                    className="absolute h-full w-full object-cover"
                                    loading="eager"
                                />
                                <div className="absolute bottom-3 left-3 aspect-1780/683 h-8">
                                    <Image
                                        src={"/logo/filmo_light.png"}
                                        alt="logo decor"
                                        fill
                                        loading="eager"
                                    />
                                </div>
                            </div>
                            <div className="flex-1 bg-(--bg-2)">
                                <div className="h-full overflow-x-hidden overflow-y-auto p-12 [&::-webkit-scrollbar]:w-0.5 [&::-webkit-scrollbar-thumb]:bg-bg-5 [&::-webkit-scrollbar-track]:bg-bg-2">
                                    {isSignInModal ? (
                                        <SignInForm
                                            setIsSignInModal={setIsSignInModal}
                                        />
                                    ) : (
                                        <SignUpForm
                                            setIsSignInModal={setIsSignInModal}
                                        />
                                    )}
                                </div>
                            </div>
                        </div>
                    </DialogContent>
                </form>
            </Dialog>
        </div>
    )
}
