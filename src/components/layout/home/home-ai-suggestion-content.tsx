"use client"

import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { useEffect, useMemo, useRef, useState } from "react"
import { Patrick_Hand_SC } from "next/font/google"
import { MagneticButton } from "@/components/ui/shadcn-io/magnetic-button"
import Image from "next/image"
import { GoogleGenAI } from "@google/genai"
import { toast } from "sonner"
import { useSession } from "next-auth/react"
import { sendRequest } from "@/utils/fetch.wrapper"
import FilmGridItem from "@/components/shared/film-grid-item"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"

const patrickHandSC = Patrick_Hand_SC({ weight: "400" })

interface Props {
    className?: string
}

export default function HomeAISuggestionContent({ className }: Props) {
    const { data: session } = useSession()
    const [userPrompt, setUserPrompt] = useState("")
    const [isGenerating, setIsGenerating] = useState(false)
    const ai = useMemo(
        () =>
            new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY }),
        []
    )
    const [inputFilmsData, setInputFilmsData] = useState<IFilm[]>([])
    const [outputFilmsData, setOutputFilmsData] = useState<IFilm[]>([])

    useEffect(() => {
        ;(async () => {
            const filmsData = await sendRequest<IResponse<IPaginate<IFilm>>>({
                url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/films`,
                method: "GET",
                queryParams: {
                    page: 0,
                    size: 10,
                },
                headers: {
                    Authorization: `Bearer ${session!.accessToken}`,
                },
            }).then((res) => res.data?.content)
            if (!filmsData || !filmsData.length) {
                toast.error("Lấy dữ liệu thất bại, vui lòng thử lại sau")
            } else {
                setInputFilmsData(filmsData)
            }
        })()
    }, [])

    const handleGenerateWidthAI = async () => {
        setIsGenerating(true)

        const prompt = `Dựa vào dữ liệu danh sách phim đầu vào sau ${JSON.stringify(inputFilmsData)}, hãy gợi ý 3 phim với promt người dùng sau: ${userPrompt} . Trả về nguyên mảng đối tượng theo cấu trúc và dữ liệu y hệt đầu vào, không trả thêm ký tự thừa, không chứa markdown, không chứa ký tự đặc biệt để parse JSON. Cố gắng trả về kết quả sao cho phù hợp nhất với prompt của người dùng dựa trên dữ liệu đầu vào. Trường hợp đặc biệt ngoại lệ: prompt của người dùng không liên quan đến cảm xúc, suy nghĩ, tâm trạng , hoặc không liên quan đến việc xem phim, chỉ trả về: null`

        try {
            const response = await ai.models.generateContent({
                model:
                    process.env.NEXT_PUBLIC_GEMINI_MODEL || "gemini-2.5-flash",
                contents: prompt,
            })
            // console.log(response.text)

            if (!response.text) {
                throw "Không có kết quả"
            }

            if (response.text === "null") {
                throw `Prompt bạn nhập không phù hợp, vui lòng thử lại sau`
            }

            const resultFilmData: IFilm[] = JSON.parse(response.text)
            setOutputFilmsData(resultFilmData)
        } catch (error) {
            if (error === "Không có kết quả") {
                toast.error("Không có kết quả")
            } else if (
                error === `Prompt bạn nhập không phù hợp, vui lòng thử lại sau`
            ) {
                toast.warning(
                    `Prompt bạn nhập không phù hợp, vui lòng thử lại sau`
                )
            } else {
                toast.error("Hệ thống đang bận, vui lòng thử lại sau !")
            }
        } finally {
            setIsGenerating(false)
        }
    }

    return (
        <div className={cn("px-10", className)}>
            <h2 className="text-2xl font-bold">
                Chưa biết xem gì ? Để AI đề xuất
            </h2>
            <div className="relative mt-3 flex h-96 overflow-hidden rounded-2xl">
                <div
                    className="absolute inset-0 brightness-50"
                    style={{
                        background:
                            "linear-gradient(180deg, rgba(169, 202, 255, 1.000) 0.000%, rgba(184, 203, 255, 1.000) 16.667%, rgba(211, 203, 255, 1.000) 33.333%, rgba(240, 200, 249, 1.000) 50.000%, rgba(255, 197, 241, 1.000) 66.667%, rgba(255, 192, 236, 1.000) 83.333%, rgba(255, 186, 236, 1.000) 100.000%",
                    }}
                ></div>
                {!outputFilmsData.length ? (
                    <div
                        key={0}
                        className="z-10 m-auto transition-opacity duration-500 starting:opacity-0"
                    >
                        <Input
                            type="text"
                            value={userPrompt}
                            onChange={(e) => setUserPrompt(e.target.value)}
                            onKeyDown={(e) => {
                                e.key === "Enter" && handleGenerateWidthAI()
                            }}
                            placeholder="Nói lên tâm trạng, cảm xúc của bạn, phần còn lại cứ để AI lo ..."
                            className={cn(
                                `h-auto w-[570px] rounded-none border-transparent border-b-neutral-50/50 pb-3 text-3xl! caret-blue-200 shadow-none transition-[border-color,translate] duration-500 selection:bg-blue-300 placeholder:text-2xl placeholder:text-neutral-200/50 focus:border-transparent! focus:border-b-neutral-50/90! focus-visible:ring-0 ${patrickHandSC.className}`,
                                userPrompt && "-translate-y-1/2"
                            )}
                        />
                        {userPrompt && (
                            <MagneticButton
                                type="button"
                                disabled={isGenerating}
                                className="absolute top-3/5 left-1/2 w-[185.41px] -translate-x-1/2 transition-[scale,opacity] duration-600 disabled:pointer-events-none disabled:opacity-80 starting:scale-75 starting:opacity-50"
                                onClick={handleGenerateWidthAI}
                            >
                                <div
                                    className={cn(
                                        "relative size-5",
                                        isGenerating && "size-3 animate-ping"
                                    )}
                                >
                                    <Image
                                        src={"/logo/Google-gemini-icon.svg"}
                                        alt="gemini icon"
                                        fill
                                    />
                                </div>
                                {!isGenerating
                                    ? "Bắt đầu đề xuất"
                                    : "Đang suy nghĩ"}
                            </MagneticButton>
                        )}
                    </div>
                ) : (
                    <div key={1} className="z-10 m-auto w-2/5">
                        <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(155px,1fr))] justify-items-center gap-x-5 transition-[opacity,scale] duration-500 starting:scale-50 starting:opacity-0">
                            {outputFilmsData.slice(0, 3).map((film) => (
                                <FilmGridItem
                                    key={film.id}
                                    className="h-[202.32px] w-[155px]"
                                    filmData={film}
                                />
                            ))}
                        </div>
                        <Button
                            className="absolute top-2 right-2 h-auto cursor-pointer rounded-2xl bg-neutral-200/25 backdrop-blur-[1px] transition-colors duration-500 hover:bg-neutral-200/10"
                            onClick={() => {
                                setOutputFilmsData([])
                                setUserPrompt("")
                            }}
                        >
                            <X className="size-6 text-neutral-700" />
                        </Button>
                    </div>
                )}
            </div>
        </div>
    )
}
