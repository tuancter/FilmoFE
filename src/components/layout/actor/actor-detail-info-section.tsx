"use client"

import {
    ageCounter,
    gnrAvatarURL,
    gnrCountryVietName,
    gnrSex,
} from "@/utils/utils"
import Image from "next/image"
import { usePathname } from "next/navigation"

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
import { Facebook, Instagram, Send, Twitch, Twitter } from "lucide-react"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"

interface Props {
    actorData: IActor
}

export default function ActorDetailInfoSection({ actorData }: Props) {
    const pathname = usePathname()

    return (
        <>
            <div className="relative aspect-square w-40">
                <Image
                    src={gnrAvatarURL(actorData.avatarURL)}
                    alt="actor avatar"
                    fill
                    priority
                    sizes="hihi"
                    className="rounded-4xl object-cover"
                />
            </div>
            <p className="mt-4 text-3xl font-semibold">{actorData.name}</p>
            <Dialog>
                <DialogTrigger asChild>
                    <div className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-full border border-base-color/50 px-4 py-2 transition-colors duration-300 hover:bg-[#ffffff05] hover:text-primary-color">
                        <Send size={18} />
                        <span>Chia sẻ</span>
                    </div>
                </DialogTrigger>
                <DialogContent className="border-none bg-bg-2 text-neutral-50/90 sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Chia sẻ link</DialogTitle>
                        <DialogDescription>
                            Bất kỳ ai có đường liên kết này đều có thể truy cập
                            (localhost thì không)
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex items-center gap-2">
                        <div className="grid flex-1 gap-2">
                            <Label htmlFor="link" className="sr-only">
                                Link
                            </Label>
                            <Input
                                className="border-neutral-50/20 selection:bg-primary-color selection:text-primary-button-text"
                                id="link"
                                defaultValue={`${process.env.NEXT_PUBLIC_FRONTEND_URL}${pathname}`}
                                readOnly
                            />
                        </div>
                    </div>
                    <DialogFooter className="flex-col!">
                        <p>Hoặc chia sẻ với:</p>
                        <div className="flex gap-3 *:rounded-full *:bg-[#fff1]">
                            <Button
                                className="h-auto cursor-pointer p-3!"
                                onClick={() =>
                                    alert("Đã chia sẻ lên Facebook!")
                                }
                            >
                                <Facebook size={18} />
                            </Button>
                            <Button
                                className="h-auto cursor-pointer p-3!"
                                onClick={() =>
                                    alert("Đã chia sẻ lên Instagram !")
                                }
                            >
                                <Instagram size={18} />
                            </Button>
                            <Button
                                className="h-auto cursor-pointer p-3!"
                                onClick={() => alert("Đã chia sẻ lên X !")}
                            >
                                <Twitter size={18} />
                            </Button>
                            <Button
                                className="h-auto cursor-pointer p-3!"
                                onClick={() => alert("Đã chia sẻ lên Twitch !")}
                            >
                                <Twitch size={18} />
                            </Button>
                        </div>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <div className="*:mt-5 *:*:last:text-base-color">
                <div>
                    <p className="font-medium">Bio: </p>
                    <p className="mt-1">{actorData.bio}</p>
                </div>

                <div>
                    <span>Ngày sinh: </span>
                    <span>
                        <span>
                            {actorData.birthday
                                ? new Date(
                                      actorData.birthday
                                  ).toLocaleDateString("vi-VI", {
                                      dateStyle: "medium",
                                  })
                                : "Đang cập nhật"}
                        </span>
                        <span>
                            {actorData.birthday &&
                                ` (${ageCounter(actorData.birthday)} tuổi)`}
                        </span>
                    </span>
                </div>

                <div>
                    <span>Giới tính: </span>
                    <span>{gnrSex(actorData.sex)}</span>
                </div>

                <div>
                    <span>Quốc tịch: </span>
                    <span>{gnrCountryVietName(actorData.nationality)}</span>
                </div>
            </div>
        </>
    )
}
