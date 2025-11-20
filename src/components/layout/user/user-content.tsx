"use client"

import { cn } from "@/lib/utils"
import {
    CircleDollarSign,
    CreditCard,
    Dot,
    GripHorizontal,
    Heart,
    History,
    Infinity,
    LogOut,
    Mars,
    UserRound,
    Venus,
    VenusAndMars,
} from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

import {
    calculateTimeLeft,
    convertCurrency,
    gnrAvatarURL,
    sleep,
} from "@/utils/utils"
import { useRouter, useSearchParams } from "next/navigation"
import { signOut, useSession } from "next-auth/react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import UserUpdateInfoForm from "./user-update-info-form"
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

import { useState } from "react"
import UserUpdateAvatarForm from "./user-update-avatar-form"
import FilmGridItem from "@/components/shared/film-grid-item"
import { Progress } from "@/components/ui/progress"
import { Tektur } from "next/font/google"
import { sendRequest } from "@/utils/fetch.wrapper"
import { toast } from "sonner"
import { revalidateSubscriptionTag } from "@/app/server_function/action"
import { useQueryClient } from "@tanstack/react-query"
const tektur = Tektur()

interface Props {
    className: string
    favoritedFilms: IFilmFavorite[]
    watchedFilms: IFilmWatched[]
    currentSubscription: ISubscription
    transactionHistory: ITransaction[]
}

export default function UserContent({
    className,
    favoritedFilms,
    watchedFilms,
    currentSubscription,
    transactionHistory,
}: Props) {
    const searchParams = useSearchParams()
    const search = searchParams.get("t")
    const initTab = search ?? "favorite"
    const router = useRouter()
    const queryClient = useQueryClient()

    const { data: session, update } = useSession()
    const user = session?.user

    if (!session || !user) {
        return "Nếu thấy dòng này -> bug logic"
    }

    const [isChangeAvatarModalOpen, setIsChangeAvatarModalOpen] =
        useState(false)

    const handleSwitchTab = (tab: string) => {
        router.replace(`/user?t=${tab}`)
    }

    const handleAutoRenew = async () => {
        if (currentSubscription.planCode === "FREE") {
            toast.error(
                "Gói hiện tại của bạn không đủ điều kiện bật tự động gia hạn"
            )
            return
        }

        const res = await sendRequest<IResponse<void>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/subscriptions/auto-renew`,
            method: "POST",
            headers: {
                Authorization: `Bearer ${session.accessToken}`,
            },
            body: {
                subscriptionId: currentSubscription.id,
                autoRenew: !currentSubscription.autoRenew,
            },
            nextOption: {
                next: {
                    tags: ["subscription"],
                },
            },
        })

        if (res.success) {
            toast.success(
                currentSubscription.autoRenew
                    ? "Hủy tự động gia hạn thành công !"
                    : "Cập nhật tự động gia hạn thành công !"
            )
            revalidateSubscriptionTag()
        } else {
            toast.error(res.message)
        }
    }

    const handleRefund = async () => {
        if (currentSubscription.planCode === "FREE") {
            toast.error("Gói hiện tại của bạn không đủ điều kiện hoàn tiền")
            return
        }

        const res = await sendRequest<IResponse<void>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/subscriptions/refund`,
            method: "POST",
            headers: {
                Authorization: `Bearer ${session.accessToken}`,
            },
            body: {
                subscriptionId: currentSubscription.id,
            },
        })

        if (res.success) {
            toast.success(
                "Yêu cầu hoàn tiền đã được chấp nhận, vui lòng kiểm tra thông báo !"
            )
            queryClient.invalidateQueries({ queryKey: ["notification"] })

            const newInfo = await sendRequest<IResponse<IUser>>({
                url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/users/profile`,
                method: "GET",
                headers: {
                    Authorization: `Bearer ${session.accessToken}`,
                },
            }).then((res) => res.data)

            if (!newInfo) {
                toast.error(
                    "Lỗi đồng bộ thông tin, vui lòng đăng xuất và thử lại sau !"
                )
                return
            }
            update(newInfo)
            router.refresh()
        } else {
            toast.error(res.message)
        }
    }

    const totalAmount = transactionHistory.reduce(
        (accumulator, transaction) => accumulator + transaction.amount,
        0
    )

    return (
        <div className={cn("", className)}>
            <Tabs defaultValue={initTab} className="w-full flex-row gap-10">
                <div className="flex h-[700px] w-[300px] flex-col rounded-3xl bg-[#25272f] p-10">
                    <h1 className="text-xl font-bold">Quản lý tài khoản</h1>

                    <TabsList className="mt-8 h-auto w-full flex-col items-stretch bg-transparent p-0! *:justify-start *:gap-3 *:rounded-none *:border-b *:border-b-[#ccc]/10 *:px-0 *:py-5 *:text-neutral-50 *:data-[state=active]:bg-transparent *:data-[state=active]:text-primary-color">
                        <TabsTrigger
                            value="favorite"
                            onClick={() => handleSwitchTab("favorite")}
                        >
                            <Heart />
                            Yêu thích
                        </TabsTrigger>
                        <TabsTrigger
                            value="history"
                            onClick={() => handleSwitchTab("history")}
                        >
                            <History />
                            Xem tiếp
                        </TabsTrigger>
                        <TabsTrigger
                            value="account"
                            onClick={() => handleSwitchTab("account")}
                        >
                            <UserRound />
                            Tài khoản
                        </TabsTrigger>
                        <TabsTrigger
                            value="subscription"
                            onClick={() => handleSwitchTab("subscription")}
                        >
                            <CreditCard />
                            Gói đăng ký
                        </TabsTrigger>
                        <TabsTrigger
                            value="transaction"
                            onClick={() => handleSwitchTab("transaction")}
                        >
                            <CircleDollarSign />
                            Lịch sử giao dịch
                        </TabsTrigger>
                    </TabsList>

                    <div className="mt-auto">
                        <Avatar className="relative size-14 border-2 border-solid border-neutral-50/80 hover:brightness-90">
                            {user?.avatarURL && (
                                <AvatarImage
                                    src={gnrAvatarURL(user?.avatarURL)}
                                />
                            )}
                            <AvatarFallback className="cursor-default bg-neutral-50/20 text-2xl">
                                {user?.displayName.at(0)?.toUpperCase()}
                            </AvatarFallback>
                        </Avatar>

                        <div className="mt-3 text-base-color">
                            <div className="flex items-center gap-2">
                                <div className="overflow-hidden">
                                    {user?.displayName}
                                </div>
                                <div>
                                    {user?.sex === "MALE" && (
                                        <Mars
                                            size={15}
                                            className="text-primary-color"
                                        />
                                    )}
                                    {user?.sex === "FEMALE" && (
                                        <Venus
                                            size={15}
                                            className="text-primary-color"
                                        />
                                    )}
                                    {user?.sex === "OTHER" && (
                                        <Infinity
                                            size={15}
                                            className="text-primary-color"
                                        />
                                    )}
                                    {!user?.sex && (
                                        <VenusAndMars
                                            size={15}
                                            className="text-primary-color"
                                        />
                                    )}
                                </div>
                            </div>
                            <p className="mt-0.5">{user?.email}</p>
                        </div>

                        <Button
                            onClick={async () => {
                                signOut({ callbackUrl: "/" })
                            }}
                            className="mt-4 cursor-pointer bg-transparent py-3 pl-0! font-semibold hover:bg-transparent"
                        >
                            <LogOut />
                            Thoát
                        </Button>
                    </div>
                </div>
                <div className="flex-1">
                    <TabsContent
                        value="favorite"
                        key={1}
                        className="transition-opacity duration-500 starting:opacity-0"
                    >
                        <h2 className="text-xl font-bold">Yêu thích</h2>
                        {!favoritedFilms.length ? (
                            <div
                                key={0}
                                className="mt-5 h-[96px] w-full rounded-2xl bg-[rgba(0,0,0,.2)] transition-opacity duration-500 starting:opacity-0"
                            >
                                <div className="mt-6 flex h-full">
                                    <span className="m-auto">
                                        Bạn chưa có phim yêu thích nào
                                    </span>
                                </div>
                            </div>
                        ) : (
                            <div
                                key={1}
                                className="mt-5 w-full rounded-2xl bg-[rgba(0,0,0,.2)] p-8 transition-opacity duration-500 starting:opacity-0"
                            >
                                <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(162.32px,1fr))] justify-items-center gap-x-1 gap-y-8">
                                    {favoritedFilms.map((favoritedFilm) => (
                                        <FilmGridItem
                                            key={favoritedFilm.film.id}
                                            className="h-[202.32px] w-[155px]"
                                            filmData={favoritedFilm.film}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </TabsContent>
                    <TabsContent
                        value="history"
                        key={2}
                        className="transition-opacity duration-500 starting:opacity-0"
                    >
                        <h2 className="text-xl font-bold">Xem tiếp</h2>
                        {!watchedFilms.length ? (
                            <div
                                key={0}
                                className="mt-5 h-[96px] w-full rounded-2xl bg-[rgba(0,0,0,.2)] transition-opacity duration-500 starting:opacity-0"
                            >
                                <div className="mt-6 flex h-full">
                                    <span className="m-auto">
                                        Bạn chưa xem phim nào
                                    </span>
                                </div>
                            </div>
                        ) : (
                            <div
                                key={1}
                                className="mt-5 w-full rounded-2xl bg-[rgba(0,0,0,.2)] p-8 transition-opacity duration-500 starting:opacity-0"
                            >
                                <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(162.32px,1fr))] justify-items-center gap-x-1 gap-y-8">
                                    {watchedFilms.map((watchedFilm) => (
                                        <div
                                            key={watchedFilm.film.id}
                                            className="relative"
                                        >
                                            <FilmGridItem
                                                className="h-[202.32px] w-[155px]"
                                                filmData={watchedFilm.film}
                                            />
                                            <div className="absolute top-[202.32px] w-full">
                                                <Progress
                                                    value={
                                                        watchedFilm.watchedPercent
                                                    }
                                                    className="h-1 rounded-sm bg-neutral-600 *:data-[slot=progress-indicator]:bg-green-600"
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </TabsContent>
                    <TabsContent
                        value="account"
                        key={3}
                        className="transition-opacity duration-500 starting:opacity-0"
                    >
                        <h2 className="text-xl font-bold">Tài khoản</h2>
                        <p className="mt-2 text-base-color">
                            Cập nhật thông tin tài khoản
                        </p>
                        <div className="mt-7 flex gap-12">
                            <UserUpdateInfoForm className="w-[472px]" />
                            <div className="py-7">
                                <Dialog
                                    open={isChangeAvatarModalOpen}
                                    onOpenChange={() =>
                                        setIsChangeAvatarModalOpen((c) => !c)
                                    }
                                >
                                    <DialogTrigger asChild>
                                        <div>
                                            <Avatar className="relative size-30 cursor-pointer border-3 border-solid border-neutral-50/80 hover:brightness-90">
                                                {user?.avatarURL && (
                                                    <AvatarImage
                                                        src={gnrAvatarURL(
                                                            user?.avatarURL
                                                        )}
                                                    />
                                                )}
                                                <AvatarFallback className="bg-neutral-50/20 text-6xl">
                                                    {user?.displayName
                                                        .at(0)
                                                        ?.toUpperCase()}
                                                </AvatarFallback>
                                            </Avatar>
                                            <Button className="mt-4 cursor-pointer bg-transparent text-[13px] hover:bg-transparent">
                                                <GripHorizontal />
                                                <span>Sửa avatar</span>
                                            </Button>
                                        </div>
                                    </DialogTrigger>
                                    <DialogContent className="border-none bg-bg-2 text-neutral-50/90 sm:max-w-[425px]">
                                        <DialogHeader>
                                            <DialogTitle>
                                                Sửa avatar
                                            </DialogTitle>
                                            <DialogDescription>
                                                Cá nhân hóa tài khoản của bạn
                                                với ảnh đại diện
                                            </DialogDescription>
                                            <UserUpdateAvatarForm
                                                className="mt-3"
                                                setIsChangeAvatarModalOpen={
                                                    setIsChangeAvatarModalOpen
                                                }
                                            />
                                        </DialogHeader>
                                    </DialogContent>
                                </Dialog>
                            </div>
                        </div>
                    </TabsContent>
                    <TabsContent
                        value="subscription"
                        key={4}
                        className="transition-opacity duration-500 starting:opacity-0"
                    >
                        <h2 className="text-xl font-bold">Gói đăng ký</h2>
                        <div className="mt-5 flex w-[320px] flex-col rounded-2xl p-8 [background:linear-gradient(15deg,rgba(53,74,186,.4),rgba(53,74,186,.8))]">
                            <h3
                                className={`${tektur.className} text-center text-3xl font-bold`}
                            >
                                Gói {currentSubscription.planCode}
                            </h3>

                            <p className="mt-3 text-center text-primary-color">
                                <span>Thời hạn còn lại: </span>
                                {currentSubscription.planCode === "FREE" ? (
                                    <Infinity
                                        size={18}
                                        className="inline text-primary-color"
                                    />
                                ) : (
                                    calculateTimeLeft(
                                        currentSubscription.expireAt
                                    )
                                )}
                            </p>

                            <p className="mt-5">
                                <Dot className="inline" />
                                <span>Tự động gia hạn: </span>
                                {currentSubscription.autoRenew ? "Có" : "Không"}
                            </p>
                            <p className="mt-1">
                                <Dot className="inline" />
                                <span>Ngày đăng ký: </span>
                                {new Date(
                                    currentSubscription.startAt
                                ).toLocaleString("vi")}
                            </p>
                            <p className="mt-1">
                                <Dot className="inline" />
                                <span>Ngày hết hạn: </span>
                                {currentSubscription.planCode === "FREE" ? (
                                    <Infinity
                                        size={18}
                                        className="inline text-primary-color"
                                    />
                                ) : (
                                    new Date(
                                        currentSubscription.expireAt
                                    ).toLocaleString("vi")
                                )}
                            </p>

                            <Button
                                variant={"outline"}
                                className="mt-8 w-full cursor-pointer text-neutral-800 brightness-95"
                                onClick={handleAutoRenew}
                            >
                                {currentSubscription.autoRenew
                                    ? "Hủy gian hạn"
                                    : "Bật gia hạn"}
                            </Button>
                            <Button
                                className="mt-5 w-full cursor-pointer bg-primary-color text-primary-button-text hover:bg-primary-color-hover"
                                onClick={handleRefund}
                            >
                                Yêu cầu hoàn tiền
                            </Button>
                        </div>
                    </TabsContent>
                    <TabsContent
                        value="transaction"
                        key={5}
                        className="transition-opacity duration-500 starting:opacity-0"
                    >
                        <h2 className="text-xl font-bold">Lịch sử giao dịch</h2>
                        {!transactionHistory.length ? (
                            <div
                                key={0}
                                className="mt-5 h-[96px] w-full rounded-2xl bg-[rgba(0,0,0,.2)] transition-opacity duration-500 starting:opacity-0"
                            >
                                <div className="mt-6 flex h-full">
                                    <span className="m-auto">
                                        Bạn chưa thực hiện giao dịch nào
                                    </span>
                                </div>
                            </div>
                        ) : (
                            <div
                                key={1}
                                className="mt-5 w-full rounded-2xl bg-[rgba(0,0,0,.2)] p-8 transition-opacity duration-500 starting:opacity-0"
                            >
                                <Table>
                                    <TableCaption>
                                        Chưa làm phân trang
                                    </TableCaption>
                                    <TableHeader>
                                        <TableRow className="*:text-neutral-50! hover:bg-transparent">
                                            <TableHead className="w-[50px]">
                                                STT
                                            </TableHead>
                                            <TableHead>Mã giao dịch</TableHead>
                                            <TableHead>
                                                Loại giao dịch
                                            </TableHead>
                                            <TableHead>Trạng thái</TableHead>
                                            <TableHead>Thời gian</TableHead>
                                            <TableHead>Số dư cuối</TableHead>
                                            <TableHead className="text-right">
                                                Số tiền
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {transactionHistory.map(
                                            (transaction, index) => (
                                                <TableRow
                                                    key={index}
                                                    className="h-14 border-base-color hover:bg-white/5"
                                                >
                                                    <TableCell className="font-medium">
                                                        {index}
                                                    </TableCell>
                                                    <TableCell>
                                                        {transaction.vnPayTxnRef ||
                                                            "Giao dịch nội bộ"}
                                                    </TableCell>
                                                    <TableCell>
                                                        {transaction.type}
                                                    </TableCell>
                                                    <TableCell>
                                                        {transaction.status}
                                                    </TableCell>
                                                    <TableCell>
                                                        {new Date(
                                                            transaction.createdAt
                                                        ).toLocaleString("vi")}
                                                    </TableCell>
                                                    <TableCell>
                                                        {convertCurrency(
                                                            transaction.afterBalance
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        {convertCurrency(
                                                            transaction.amount
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            )
                                        )}
                                    </TableBody>
                                    <TableFooter className="bg-green-200/30">
                                        <TableRow className="h-12 hover:bg-green-300/20">
                                            <TableCell colSpan={6}>
                                                Tổng số
                                            </TableCell>
                                            <TableCell className="text-right">
                                                {convertCurrency(totalAmount)}
                                            </TableCell>
                                        </TableRow>
                                    </TableFooter>
                                </Table>
                            </div>
                        )}
                    </TabsContent>
                </div>
            </Tabs>
        </div>
    )
}
