"use client"

import {
    ChevronDown,
    Clapperboard,
    LayoutDashboard,
    User,
    Film,
    Nut,
    Shapes,
    CreditCard,
    ArrowRightLeft,
    User2,
    ChevronUp,
    EllipsisVertical,
    LogOut,
    UserRound,
    CircleDollarSign,
} from "lucide-react"

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar"
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible"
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
import Link from "next/link"
import { redirect, usePathname, useRouter } from "next/navigation"
import { signOut, useSession } from "next-auth/react"
import { toast } from "sonner"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { gnrAvatarURL } from "@/utils/utils"

// Menu items.
export const system_menu_items = [
    {
        title: "Dashboard",
        url: "/dashboard/home",
        icon: LayoutDashboard,
    },
    {
        title: "Người dùng",
        url: "/dashboard/users",
        icon: User,
    },
    {
        title: "Phim",
        url: "/dashboard/films",
        icon: Film,
    },
    {
        title: "Diễn viên",
        url: "/dashboard/actors",
        icon: Nut,
    },
    {
        title: "Chủ đề",
        url: "/dashboard/topics",
        icon: Shapes,
    },
]

export const spt_menu_items = [
    {
        title: "Gói đăng ký",
        url: "/dashboard/subscriptions",
        icon: CreditCard,
    },
    {
        title: "Giao dịch",
        url: "/dashboard/transactions",
        icon: ArrowRightLeft,
    },
]

export default function DashboardSidebar() {
    const pathname = usePathname()
    const router = useRouter()
    const { data: session } = useSession()
    const user = session?.user

    if (!session || !user || user.role !== "ADMIN") {
        // toast.warning("Bạn không có quyền truy cập trang này !")
        redirect("/")
    }

    return (
        <Sidebar collapsible="icon" variant="floating">
            <SidebarHeader>
                <Link
                    href={"/dashboard"}
                    className="flex items-center gap-2 p-2"
                >
                    <Clapperboard className="transition-opacity duration-500 starting:opacity-0" />
                    <span className="text-xl font-semibold group-data-[collapsible=icon]:hidden">
                        Filmo Inc
                    </span>
                </Link>
            </SidebarHeader>

            <SidebarContent>
                {/* Hệ thống */}
                <Collapsible defaultOpen className="group/collapsible">
                    <SidebarGroup>
                        <SidebarGroupLabel asChild>
                            <CollapsibleTrigger>
                                Hệ thống
                                <ChevronDown className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-180" />
                            </CollapsibleTrigger>
                        </SidebarGroupLabel>
                        <CollapsibleContent>
                            <SidebarGroupContent>
                                <SidebarMenu>
                                    {system_menu_items.map((item) => (
                                        <SidebarMenuItem key={item.title}>
                                            <SidebarMenuButton
                                                asChild
                                                {...(pathname === item.url
                                                    ? { isActive: true }
                                                    : {})}
                                            >
                                                <Link href={item.url}>
                                                    <item.icon />
                                                    <span>{item.title}</span>
                                                </Link>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                    ))}
                                </SidebarMenu>
                            </SidebarGroupContent>
                        </CollapsibleContent>
                    </SidebarGroup>
                </Collapsible>

                {/* Đăng ký & giao dich */}
                <Collapsible defaultOpen className="group/collapsible">
                    <SidebarGroup>
                        <SidebarGroupLabel asChild>
                            <CollapsibleTrigger>
                                Đăng ký & giao dịch
                                <ChevronDown className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-180" />
                            </CollapsibleTrigger>
                        </SidebarGroupLabel>
                        <CollapsibleContent>
                            <SidebarGroupContent>
                                <SidebarMenu>
                                    {spt_menu_items.map((item) => (
                                        <SidebarMenuItem key={item.title}>
                                            <SidebarMenuButton
                                                asChild
                                                {...(pathname === item.url
                                                    ? { isActive: true }
                                                    : {})}
                                            >
                                                <Link href={item.url}>
                                                    <item.icon />
                                                    <span>{item.title}</span>
                                                </Link>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                    ))}
                                </SidebarMenu>
                            </SidebarGroupContent>
                        </CollapsibleContent>
                    </SidebarGroup>
                </Collapsible>
            </SidebarContent>

            <SidebarFooter>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                className="h-12 group-data-[collapsible=icon]:px-0!"
                                asChild
                            >
                                <SidebarMenuButton className="">
                                    <Avatar className="relative size-10 rounded-xl border-2 border-solid border-neutral-800/20 group-data-[collapsible=icon]:size-8">
                                        {user.avatarURL && (
                                            <AvatarImage
                                                src={gnrAvatarURL(
                                                    user.avatarURL
                                                )}
                                            />
                                        )}
                                        <AvatarFallback className="bg-neutral-50/20">
                                            {user.displayName
                                                .at(0)
                                                ?.toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-semibold">
                                            {user.displayName}
                                        </p>
                                        <p className="text-[11px]">
                                            {user.email}
                                        </p>
                                    </div>
                                    <EllipsisVertical className="ml-auto" />
                                </SidebarMenuButton>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                side="right"
                                sideOffset={15}
                                align="end"
                                alignOffset={-10}
                                className="w-[--radix-popper-anchor-width] bg-white text-neutral-800"
                            >
                                <DropdownMenuLabel className="flex items-center gap-2">
                                    <Avatar className="relative size-10 rounded-xl border-2 border-solid border-neutral-800/20">
                                        {user.avatarURL && (
                                            <AvatarImage
                                                src={gnrAvatarURL(
                                                    user.avatarURL
                                                )}
                                            />
                                        )}
                                        <AvatarFallback className="bg-neutral-50/20">
                                            {user.displayName
                                                .at(0)
                                                ?.toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-semibold">
                                            {user.displayName}
                                        </p>
                                        <p className="text-[11px]">
                                            {user.email}
                                        </p>
                                    </div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator className="bg-base-color/30" />
                                <DropdownMenuItem
                                    onClick={() =>
                                        router.push("/user?t=account")
                                    }
                                >
                                    <UserRound />
                                    <span>Tài khoản</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    onClick={() =>
                                        router.push("/user?t=transaction")
                                    }
                                >
                                    <CircleDollarSign />
                                    <span>Giao dịch</span>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator className="bg-base-color/30" />

                                <DropdownMenuItem
                                    onClick={() =>
                                        signOut({ callbackUrl: "/" })
                                    }
                                    className="text-red-400 hover:bg-(--accent) hover:text-red-500!"
                                >
                                    <LogOut />
                                    Thoát
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    )
}
