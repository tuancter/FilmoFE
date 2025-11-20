// Import global styles and fonts
import "./globals.css"
import { Inter } from "next/font/google"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
    title: "404 - Không tìm thấy nội dung",
    description: "Trang bạn tìm hiện không tồn tại.",
}

export default function GlobalNotFound() {
    return (
        <html lang="en" className={inter.className}>
            <body className="bg-(--bg-color) text-neutral-50/90">
                <div className="flex h-screen w-screen">
                    <div className="m-auto flex flex-col items-center">
                        <div className="relative aspect-625/416 h-60">
                            <Image
                                src={"/poster/404_01-min.jpg"}
                                alt="not found image meme"
                                fill
                                priority
                                sizes="hihi"
                            />
                        </div>
                        <h1 className="mt-10 text-4xl font-bold">
                            Lỗi 404 - Không tìm thấy nội dung
                        </h1>
                        <p className="mt-5 text-base text-base-color">
                            Trang bạn đang tìm kiếm không tồn tại, vui lòng kiểm
                            tra đường dẫn hoặc quay về trang chủ
                        </p>
                        <Button
                            asChild
                            className="mt-8 bg-primary-color text-primary-button-text hover:bg-primary-color-hover"
                        >
                            <Link href={"/"}>Về trang chủ</Link>
                        </Button>
                    </div>
                </div>
            </body>
        </html>
    )
}
