"use client"

import { useFooterObserver } from "@/components/provider/footer.observer.provider"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import {
    Copyright,
    Facebook,
    Instagram,
    Mail,
    Star,
    Twitch,
    Twitter,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"

interface Props {
    className: string
}

export default function Footer({ className }: Props) {
    const { ref, inView, entry } = useFooterObserver()
    return (
        <div
            ref={ref}
            className={cn("bg-(--footer-bg) px-15 py-10", className)}
        >
            <div className="flex w-max items-center gap-2 rounded-full bg-[#78140f] px-3 py-2">
                <div className="rounded-full bg-[#da251d] p-0.5">
                    <Star fill="yellow" stroke="0" size={15} />
                </div>
                <button
                    className="cursor-pointer"
                    onClick={() =>
                        alert(
                            "Nước Việt Nam là một, dân tộc Việt Nam là một. Sông có thể cạn, núi có thể mòn, song chân lý ấy không bao giờ thay đổi. 🇻🇳🇻🇳🇻🇳"
                        )
                    }
                >
                    Hoàng Sa & Trường Sa là của Việt Nam!
                </button>
            </div>
            <div className="mt-5 flex h-15 items-center gap-10">
                <div className="relative mt-5 aspect-1780/683 h-full">
                    <Image
                        src={"/logo/filmo_light.png"}
                        alt="logo"
                        fill
                        loading="eager" // tránh flick
                        priority // tắt warning
                        sizes="hihi" // tắt warning
                    />
                </div>
                <Separator
                    orientation="vertical"
                    className="h-1/2! bg-neutral-50/40"
                />
                <div className="flex gap-3 *:rounded-full *:bg-[#fff1] *:p-3">
                    <Link
                        href={
                            "mailto:noone.whos024@gmail.com?subject=Hỗ%20trợ%20khách%20hàng%20-%20Filmo&body=Xin%20chào%20đội%20ngũ%20Filmo,%0D%0A%0D%0ATôi%20cần%20được%20hỗ%20trợ%20về%20vấn%20đề:%20_____________________%0D%0A%0D%0AThông%20tin%20liên%20hệ:%0D%0A- Họ%20và%20tên:%20_____________________%0D%0A- Số%20điện%20thoại:%20_____________________%0D%0A- Email:%20_____________________%0D%0A%0D%0AXin%20cảm%20ơn!"
                        }
                        className="cursor-pointer"
                    >
                        <Mail size={18} />
                    </Link>
                    <button
                        className="cursor-pointer"
                        onClick={() => alert("Hi cậu <3")}
                    >
                        <Facebook size={18} />
                    </button>
                    <button
                        className="cursor-pointer"
                        onClick={() => alert("Hi cậu <3")}
                    >
                        <Instagram size={18} />
                    </button>
                    <button
                        className="cursor-pointer"
                        onClick={() => alert("Hi cậu <3")}
                    >
                        <Twitter size={18} />
                    </button>
                    <button
                        className="cursor-pointer"
                        onClick={() => alert("Hi cậu <3")}
                    >
                        <Twitch size={18} />
                    </button>
                </div>
            </div>
            <div className="mt-10 flex gap-7 text-[13px]">
                <Link href="docs/qa.rtf" download={"Hỏi đáp"}>
                    Hỏi - Đáp
                </Link>
                <Link href="docs/privacy.rtf" download={"Chính sách bảo mật"}>
                    Chính sách bảo mật
                </Link>
                <Link href="docs/terms.rtf" download={"Điều khoản sử dụng"}>
                    Điều khoản sử dụng
                </Link>
                <Link href="docs/about.rtf" download={"Giới thiệu"}>
                    Giới thiệu
                </Link>
            </div>
            <p className="mt-7 w-1/2 text-[13px]">
                Filmo – Phim hay cả thúng - Trang xem phim online chất lượng cao
                miễn phí Vietsub, thuyết minh, lồng tiếng full HD. Kho phim mới
                khổng lồ, phim chiếu rạp, phim bộ, phim lẻ từ nhiều quốc gia như
                Việt Nam, Hàn Quốc, Trung Quốc, Thái Lan, Nhật Bản, Âu Mỹ… đa
                dạng thể loại. Khám phá nền tảng phim trực tuyến hay nhất{" "}
                {new Date().getFullYear() + " "}
                chất lượng 4K!
            </p>
            <div className="mt-5 flex items-center gap-1 text-[14px]">
                <Copyright size={13} />
                <span>
                    {new Date().getFullYear() + " "}
                    Filmo
                </span>
            </div>
        </div>
    )
}
