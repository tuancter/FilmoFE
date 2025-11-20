import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { gnrAvatarURL } from "@/utils/utils"
import {
    Coins,
    Crown,
    FileUser,
    Heart,
    History,
    Infinity,
    LayoutDashboard,
    LogOut,
    Mars,
    RefreshCw,
    SquareArrowUp,
    UserRound,
    Venus,
    VenusAndMars,
    WalletMinimal,
} from "lucide-react"
import { toast } from "sonner"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuPortal,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { signOut, useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useState } from "react"

export default function HeaderMember() {
    const { data: session } = useSession()
    const router = useRouter()
    const [isOpen, setIsOpen] = useState(false)

    const user = session?.user

    if (!user) {
        return "Nếu thấy dòng này -> bug logic"
    }

    return (
        <DropdownMenu open={isOpen} onOpenChange={() => setIsOpen((c) => !c)}>
            <DropdownMenuTrigger asChild className="cursor-pointer">
                <div className="relative">
                    <Avatar className="relative size-10 border-1 border-solid border-neutral-50/80 hover:brightness-90">
                        {user.avatarURL && (
                            <AvatarImage src={gnrAvatarURL(user.avatarURL)} />
                        )}
                        <AvatarFallback className="bg-neutral-50/20">
                            {user.displayName.at(0)?.toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                    {user.currentPlan !== "FREE" && (
                        <div className="absolute -top-0.5 -right-1 rotate-45 text-primary-color">
                            <Crown size={15} fill="#ffd875" />
                        </div>
                    )}
                </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                className="w-52 border-none bg-bg-2 px-2 pt-2 text-neutral-50/90"
                align="end"
                alignOffset={-5}
                sideOffset={18}
            >
                <DropdownMenuLabel className="pb-3">
                    <div className="flex items-center gap-2">
                        <div className="overflow-hidden">
                            {user.displayName}
                        </div>
                        <div>
                            {user.sex === "MALE" && (
                                <Mars
                                    size={15}
                                    className="text-primary-color"
                                />
                            )}
                            {user.sex === "FEMALE" && (
                                <Venus
                                    size={15}
                                    className="text-primary-color"
                                />
                            )}
                            {user.sex === "OTHER" && (
                                <Infinity
                                    size={15}
                                    className="text-primary-color"
                                />
                            )}
                            {!user.sex && (
                                <VenusAndMars
                                    size={15}
                                    className="text-primary-color"
                                />
                            )}
                        </div>
                    </div>
                    <div className="mt-3">
                        {user.currentPlan === "FREE" ? (
                            <div>
                                <p className="text-[12px] text-base-color">
                                    Nâng cấp tài khoản vip để có trải nghiệm
                                    đẳng cấp hơn.
                                </p>
                                <Link
                                    href="/user/plan"
                                    className="mt-3 flex h-auto w-full items-center justify-center gap-2 rounded-sm bg-primary-color py-1 text-primary-button-text hover:bg-primary-color-hover"
                                    onClick={() => setIsOpen(false)}
                                >
                                    <span className="text-[12px]">
                                        Nâng cấp ngay
                                    </span>
                                    <SquareArrowUp size={20} />
                                </Link>
                            </div>
                        ) : (
                            <div>
                                <p className="text-[12px] text-base-color">
                                    Tuyệt vời, bạn đang là tviên vip, hãy tận
                                    hưởng trải nghiệm{" "}
                                    <span className="text-primary-color">
                                        không giới hạn
                                    </span>{" "}
                                    tại Filmo
                                </p>
                                <Link
                                    href="/user/plan"
                                    className="mt-5 flex h-auto w-full items-center justify-center gap-2 rounded-sm bg-primary-color py-1 text-primary-button-text hover:bg-primary-color-hover"
                                    onClick={() => setIsOpen(false)}
                                >
                                    <span className="text-[12px]">
                                        Đổi gói đăng ký
                                    </span>
                                    <RefreshCw size={15} />
                                </Link>
                            </div>
                        )}
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-neutral-50/10" />
                <DropdownMenuGroup>
                    <DropdownMenuItem className="hover:bg-transparent! hover:text-current!">
                        <div className="flex items-center gap-2">
                            <WalletMinimal /> Số dư
                        </div>
                        <div className="ml-auto flex items-center gap-1 text-primary-color">
                            {Math.round(user?.balance / 1000)}{" "}
                            <Coins color="#ffd875" />
                        </div>
                        <Link
                            href={"/user/payment"}
                            className="ml-1 cursor-pointer rounded-2xl bg-neutral-50/90 px-1 text-[11px] text-neutral-900 hover:bg-neutral-50"
                            onClick={() => setIsOpen(false)}
                        >
                            + Nạp
                        </Link>
                    </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator className="bg-neutral-50/10" />
                <DropdownMenuGroup>
                    <DropdownMenuItem
                        className="py-3 hover:bg-neutral-100/5! hover:text-[#ddd]!"
                        onClick={() => router.push("/user?t=favorite")}
                    >
                        <Heart className="text-[#ddd]/70" />
                        Yêu thích
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        className="py-3 hover:bg-neutral-100/5! hover:text-[#ddd]!"
                        onClick={() => router.push("/user?t=history")}
                    >
                        <History className="text-[#ddd]/70" />
                        Xem tiếp
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        className="py-3 hover:bg-neutral-100/5! hover:text-[#ddd]!"
                        onClick={() => router.push("/user?t=account")}
                    >
                        <UserRound className="text-[#ddd]/70" />
                        Tài khoản
                    </DropdownMenuItem>
                </DropdownMenuGroup>

                {user.role === "ADMIN" && (
                    <>
                        <DropdownMenuSeparator className="bg-neutral-50/10" />
                        <DropdownMenuGroup>
                            <DropdownMenuItem
                                className="py-3 hover:bg-neutral-100/5! hover:text-current!"
                                onClick={() => router.push("/dashboard")}
                            >
                                <LayoutDashboard />
                                Dashboard
                            </DropdownMenuItem>
                        </DropdownMenuGroup>
                    </>
                )}

                <DropdownMenuSeparator className="bg-neutral-50/10" />
                <DropdownMenuItem
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className="py-3 text-red-400 hover:bg-neutral-100/5! hover:text-red-500!"
                >
                    <LogOut />
                    Thoát
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
