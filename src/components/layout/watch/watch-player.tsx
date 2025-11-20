"use client"

import React, { useCallback } from "react"
import dynamic from "next/dynamic"

// This imports the functional component from the previous sample.
// Import động với thư viện phụ thuộc vào window (src: https://nextjs.org/docs/pages/guides/lazy-loading)
const VideoJS = dynamic(() => import("@/components/shared/videojs"), {
    ssr: false,
})

import videojs from "video.js"
import "video.js/dist/video-js.css" // Import Video.js CSS
import { cn } from "@/lib/utils"
import { countries, gnrFilmAssetsURL } from "@/utils/utils"
import Player from "video.js/dist/types/player"
import { useSession } from "next-auth/react"
import { redirect } from "next/navigation"
import { sendRequest } from "@/utils/fetch.wrapper"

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

interface Props {
    className?: string
    filmData: IFilm
    currentProgress: IFilmProgress
}

interface ITrack {
    src: string
    kind: string
    srclang: string
    label: string
}

export default function WatchPlayer({
    className,
    filmData,
    currentProgress,
}: Props) {
    const { data: session } = useSession()
    !session && redirect("/")

    const playerRef = React.useRef<Player>(null)

    const syncProgress = useCallback((currentTime: number) => {
        const fn = async () => {
            await sendRequest<IResponse<void>>({
                url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/films/${filmData.id}/view?second=${Math.round(currentTime)}`,
                method: "POST",
                headers: {
                    Authorization: `Bearer ${session!.accessToken}`,
                },
            })
        }
        fn()
    }, [])

    let tracksData: ITrack[] = []
    if (filmData.metadata.assets.subtitles) {
        tracksData = filmData.metadata.assets.subtitles.map((subtitle) => ({
            src: gnrFilmAssetsURL(filmData.slug, subtitle.path),
            kind: "captions",
            srclang: subtitle.lang,
            label:
                countries.find(
                    (country) =>
                        country.alphaCode.toLowerCase() ===
                        subtitle.lang.toLowerCase()
                )?.vietName || "Không xác định",
        }))
    }

    const videoJsOptions: any = {
        autoplay: false,
        controls: true,
        responsive: true,
        fluid: true,
        sources: [
            {
                src: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/stream/${filmData.slug}?userId=${session?.user.id}`,
                type: "application/x-mpegURL",
            },
        ],
        poster: gnrFilmAssetsURL(
            filmData.slug,
            filmData.metadata.assets.thumbnail
        ),
        enableSmoothSeeking: true,
        liveui: true,
        userActions: {
            hotkeys: true,
        },
        playbackRates: [0.5, 1, 1.5, 2],
        tracks: tracksData,
    }

    const handlePlayerReady = (player: Player) => {
        playerRef.current = player

        // You can handle player events here, for example:
        player.on("timeupdate", (e: any) => {
            if (Math.floor(player.currentTime()!) % 10 === 0) {
                syncProgress(player.currentTime()!)
            }
        })

        // @ts-ignore
        player.hlsQualitySelector({
            displayCurrentQuality: true, // Optional: display current quality in the menu
        })

        // @ts-ignore
        player.spriteThumbnails({
            url: gnrFilmAssetsURL(
                filmData.slug,
                filmData.metadata.assets.preview?.path
            ),
            interval: 5,
            width: 200,
            height: 113,
            columns: 10,
        })
    }

    return (
        <div className={cn(className)}>
            <VideoJS options={videoJsOptions} onReady={handlePlayerReady} />
            <Dialog defaultOpen={currentProgress.watchedSecond > 0}>
                <DialogTrigger className="h-0"></DialogTrigger>
                <DialogContent
                    className="border-none bg-bg-2 text-neutral-50/90"
                    onCloseAutoFocus={(e) => {
                        e.preventDefault()
                        playerRef.current?.focus()
                    }}
                >
                    <DialogHeader>
                        <DialogTitle>Bạn có muốn tiếp tục xem?</DialogTitle>
                        <DialogDescription className="hidden">
                            Hệ thống ghi nhận bạn đã xem đến giây{" "}
                            {currentProgress.watchedSecond}, bạn có muốn tiếp
                            tục không?
                        </DialogDescription>
                    </DialogHeader>
                    <p>
                        Hệ thống ghi nhận bạn đã xem đến giây{" "}
                        {currentProgress.watchedSecond}, bạn có muốn tiếp tục
                        không?
                    </p>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button className="cursor-pointer">Hủy</Button>
                        </DialogClose>
                        <DialogClose asChild>
                            <Button
                                type="button"
                                className="cursor-pointer bg-primary-color text-primary-button-text hover:bg-primary-color-hover"
                                onClick={() => {
                                    playerRef.current?.currentTime(
                                        currentProgress.watchedSecond
                                    )
                                    playerRef.current?.play()
                                }}
                            >
                                Đồng ý
                            </Button>
                        </DialogClose>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
