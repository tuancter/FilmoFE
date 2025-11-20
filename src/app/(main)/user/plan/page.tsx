import { Tektur } from "next/font/google"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { gnrAvatarURL } from "@/utils/utils"
import {
    Check,
    Coins,
    Infinity,
    Mars,
    Venus,
    VenusAndMars,
    WalletMinimal,
} from "lucide-react"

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
import { sendRequest } from "@/utils/fetch.wrapper"
import { redirect } from "next/navigation"
import { cn } from "@/lib/utils"
import SubscriptionTimeForm from "@/components/layout/user/plan/subsctiption-time-form"
import Link from "next/link"
import { Metadata } from "next"
import { direction } from "html2canvas-pro/dist/types/css/property-descriptors/direction"

const tektur = Tektur()

const FREE = [
    "Không có quảng cáo",
    "Xem phim thường",
    "Xem phim chất lượng 480p",
    "Cá nhân hóa ảnh đại diện",
    "Tham gia bình luận",
]
const STANDARD = [
    "Không có quảng cáo",
    "Xem phim VIP",
    "Xem phim chất lượng 720p",
    "Cá nhân hóa ảnh đại diện",
    "Tham gia bình luận",
    "Sở hữu huy hiệu FilmoX độc quyền",
]
const ULTRA = [
    "Không có quảng cáo",
    "Xem phim VIP",
    "Xem phim chất lượng không giới hạn",
    "Cá nhân hóa ảnh đại diện",
    "Tham gia bình luận",
    "Sở hữu huy hiệu FilmoX độc quyền",
]

const BenefitMap = [FREE, STANDARD, ULTRA]

export const metadata: Metadata = {
    title: "Filmo - Gói đăng ký",
    description: "Trang đăng ký gói của Filmo",
}

export default async function PlanPage() {
    const session = await getServerSession(authOptions)
    const user = session?.user

    if (!user) {
        redirect("/")
    }

    const subscriptionsData = await sendRequest<
        IResponse<IPaginate<ISubscriptionPlan>>
    >({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/subscriptions/plans`,
        method: "GET",
        headers: {
            Authorization: `Bearer ${session.accessToken}`,
        },
        queryParams: {
            direction: "asc", // đẩy đúng thứ tự mong muốn, xem thêm bên backend nếu sau thay đổi
        },
    }).then((res) => res.data?.content)

    if (!subscriptionsData) {
        return "Lỗi fetch data"
    }

    return (
        <div className="border-top border border-transparent bg-(--footer-bg) pb-30 before:absolute before:top-0 before:right-0 before:left-0 before:h-[calc(100vh-600px)] before:bg-[url(/poster/premium-bg.webp)] before:[mask-image:linear-gradient(0deg,transparent_0,black)] before:opacity-20">
            <div className="mt-30">
                <div
                    className={`${tektur.className} text-center text-5xl font-bold`}
                >
                    Tài khoản FilmoX
                </div>
                <p className="mt-3 text-center text-base-color">
                    Sở hữu tài khoản FilmoX để nhận nhiều quyền lợi và tăng trải
                    nghiệm xem phim
                </p>
                <div className="mx-auto mt-10 flex w-fit gap-5">
                    <Avatar className="relative size-20 border-2 border-solid border-neutral-50/80 hover:brightness-90">
                        {user?.avatarURL && (
                            <AvatarImage src={gnrAvatarURL(user?.avatarURL)} />
                        )}
                        <AvatarFallback className="cursor-default bg-neutral-50/20 text-2xl">
                            {user?.displayName.at(0)?.toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                    <div>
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
                        <p className="mt-1 text-base-color">
                            Bạn đang là thành viên sử dụng gói:{" "}
                            {user.currentPlan}
                        </p>
                        <div className="mt-2 flex items-center">
                            <div className="flex items-center gap-2">
                                <WalletMinimal /> Số dư
                            </div>
                            <div className="ml-5 flex items-center gap-1 text-primary-color">
                                {Math.round(user?.balance / 1000)}{" "}
                                <Coins color="#ffd875" size={18} />
                            </div>
                            <Link
                                href={"/user/payment"}
                                className="ml-5 cursor-pointer rounded-2xl bg-neutral-50/90 px-2 text-[11px] text-neutral-900 hover:bg-neutral-50"
                            >
                                + Nạp
                            </Link>
                        </div>
                    </div>
                </div>
                <div
                    className={`${tektur.className} mt-15 text-center text-3xl font-semibold`}
                >
                    Nâng cấp tài khoản FilmoX ngay bây giờ
                </div>
                <div className="mt-10 flex flex-wrap justify-center gap-10">
                    {subscriptionsData.map((subscription, index) => (
                        <div
                            key={subscription.id}
                            className="flex h-[470px] w-[300px] flex-col rounded-2xl p-8 [background:linear-gradient(15deg,rgba(53,74,186,.4),rgba(53,74,186,.8))]"
                        >
                            <div
                                className={`${tektur.className} text-3xl font-bold`}
                            >
                                Gói {subscription.code}
                            </div>
                            <div className="mt-1 flex gap-2 text-xl text-primary-color">
                                {subscription.code !== "FREE" && (
                                    <span className="line-through blur-[2px]">
                                        {Math.round(
                                            (subscription.pricePerMonth * 3) /
                                                2 /
                                                1000
                                        )}
                                        K
                                    </span>
                                )}
                                <h2>{subscription.pricePerMonth / 1000}K</h2>
                            </div>
                            <div className="mt-5">
                                {BenefitMap[index] ? (
                                    BenefitMap[index].map((benefit, index) => (
                                        <div
                                            key={index}
                                            className="mt-3 flex items-center gap-2"
                                        >
                                            <Check size={18} />
                                            {benefit}
                                        </div>
                                    ))
                                ) : (
                                    <div className="mt-3">
                                        Chưa tạo list benefit cho gói này !{" "}
                                    </div>
                                )}
                            </div>
                            <Dialog>
                                <DialogTrigger
                                    disabled={
                                        subscription.code === user.currentPlan
                                    }
                                    className={cn(
                                        "mx-auto mt-auto block w-full rounded-xl bg-neutral-50/80 py-3 font-semibold text-neutral-800",
                                        subscription.code === user.currentPlan
                                            ? "cursor-not-allowed bg-neutral-50/50"
                                            : "cursor-pointer"
                                    )}
                                >
                                    Lựa chọn
                                </DialogTrigger>
                                <DialogContent className="border-transparent bg-bg-2 text-neutral-50 sm:max-w-[500px]">
                                    <DialogHeader className="hidden">
                                        <DialogTitle>
                                            Chọn thời hạn đăng ký
                                        </DialogTitle>
                                        <DialogDescription>
                                            Make changes to your profile here.
                                            Click save when you&apos;re done.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <SubscriptionTimeForm
                                        subscriptionData={subscription}
                                    />
                                </DialogContent>
                            </Dialog>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
