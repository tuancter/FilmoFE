"use client"

import { cn } from "@/lib/utils"
import {
    Dispatch,
    SetStateAction,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react"
import { AxiosProgressEvent, AxiosRequestConfig } from "axios"
import axios from "@/lib/axios.instance.1"
import { useSession } from "next-auth/react"
import Dropzone from "@/components/shared/dropzone"
import { Button } from "@/components/ui/button"
import { CircleX, Plus, X } from "lucide-react"
import Image from "next/image"
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { countries, gnrCountryVietName, gnrFilmAssetsURL } from "@/utils/utils"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Label } from "@radix-ui/react-dropdown-menu"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { ISubtitleFile } from "@/lib/zustand.store"
import SimpleLoading from "@/components/shared/simple-loading"
import { revalidateFilmsTag } from "@/app/server_function/action"

interface Props {
    className?: string
    filmData: IFilm
    setIsModalOpen: Dispatch<SetStateAction<boolean>>
}

export default function DashboardFilmTableModalUpload({
    className,
    filmData,
    setIsModalOpen,
}: Props) {
    const { data: session } = useSession()
    // có data đổ về rồi + không cần đồng bộ hóa chỗ khác => chuyển qua local state (bỏ 1 vài state vì sync với server state rồi (thôi đẩy luôn từ client cho đỡ tốn tài nguyên))
    // const store = useStore()
    const [uploadedFilm, setUploadedFilm] = useState<File | null>(null)
    const [uploadedThumbnail, setUploadedThumbnail] = useState<File | null>(
        null
    )
    const [uploadedSubtitles, setUploadedSubtitles] = useState<ISubtitleFile[]>(
        []
    )
    const [uploadedPoster, setUploadedPoster] = useState<File | null>(null)
    const [filmUploadedPercent, setFilmUploadedPercent] = useState(0)
    const [thumbnailObjectURL, setThumbnailObjectURL] = useState(
        gnrFilmAssetsURL(filmData.slug, filmData.metadata.assets.thumbnail)
    )
    const [posterObjectURL, setPosterObjectURL] = useState(
        gnrFilmAssetsURL(filmData.slug, filmData.metadata.assets.poster)
    )

    // đồ của DashboardFilmTableUpload cũ, hiệu năng giảm nma hỗ trợ ẩn dưới nền (vẫn giữ component cũ sau có thể tối ưu hóa được thì fix sau)
    // đã tận dùng đồ này đẩy thành DashboardFilmModalUpload, không cần lưu state mỗi lần mở lại modal
    // final: thôi vẫn cần đẩy về chỗ cũ để support upload nền, đồng thời mấy cái ảnh đỡ phải revalidate lại
    // đổi tên file thành zzz-deprecated

    // đẩy con hàng này vào global state (sai lầm vì mỗi lần re-render lại tạo 1 controller mới, quá bựa)
    // update con hàng này lần 2 + 3: đẩy vào trong effect thì hạn chế scope, thử dùng memo xem có ổn k
    // update warning: hóa ra abort sai, mỗi lần setState lại là ra controller mới, chuyển qua memo xem thử
    // const filmAbortController = new AbortController()
    const [isCreateSubtitle, setIsCreateSubtitle] = useState(false)
    const [langSelected, setLangSelected] = useState("")
    const [uploadedSubtitle, setUploadedSubtitle] = useState<File | undefined>()

    // final update: cuối cùng cũng tìm ra nguyên nhân, + update axios.instance.1 đỡ ném error khi abort
    const filmAbortController = useMemo(
        () => new AbortController(),
        [uploadedFilm]
    )

    // lưu cả ref của thumb và post objectURL nữa, vừa tránh flick, tạo ảnh liên tục khi re-render vừa dọn dẹp bộ nhớ
    // đã đẩy vào zustand cho phép action sử dụng
    // const [thumbnailObjectURL, setThumbnailObjectURL] = useState("")
    // const [posterObjectURL, setPosterObjectURL] = useState("")

    useEffect(() => {
        ;(async () => {
            // console.log("run") // giữ lại sau có khi cần (gợi nhó tý)
            if (uploadedFilm) {
                const formData = new FormData()
                formData.append("file", uploadedFilm)

                const config: AxiosRequestConfig = {
                    onUploadProgress(progressEvent: AxiosProgressEvent) {
                        const percentCompleted = Math.round(
                            (progressEvent.loaded * 100) / progressEvent.total!
                        )

                        // test thử xem abort rồi thì event còn chạy không
                        // console.log("running hehe")
                        // console.log(filmAbortController.signal.aborted)

                        // quả này nếu chạy đc thì quá chí mạng (có vẻ không cần vì khi abort thì event cũng dừng, test sau)
                        !filmAbortController.signal.aborted &&
                            setFilmUploadedPercent(percentCompleted)
                    },
                    headers: {
                        Authorization: `Bearer ${session!.accessToken}`,
                    },
                    signal: filmAbortController.signal,
                }

                const res = (await axios.post(
                    `/api/upload/film?slug=${filmData.slug}`,
                    formData,
                    config
                )) as IResponse<string>

                // xử lý cho abort controller
                if (!res?.success) {
                    // console.log(res)
                    return
                }

                if (res.success && res.data) {
                    toast.success(res.message)
                } else {
                    toast.error(res.message)
                }
            }
        })()
    }, [uploadedFilm])

    useEffect(() => {
        ;(async () => {
            if (uploadedThumbnail) {
                const formData = new FormData()
                formData.append("file", uploadedThumbnail)

                const config: AxiosRequestConfig = {
                    headers: {
                        Authorization: `Bearer ${session!.accessToken}`,
                    },
                }

                const res = (await axios.post(
                    `/api/upload/thumbnail?slug=${filmData.slug}`,
                    formData,
                    config
                )) as IResponse<string>

                if (res.success && res.data) {
                    toast.success(res.message)
                    setThumbnailObjectURL(
                        URL.createObjectURL(uploadedThumbnail)
                    )
                } else {
                    toast.error(res.message)
                }
            }
        })()
    }, [uploadedThumbnail])

    useEffect(() => {
        ;(async () => {
            if (uploadedPoster) {
                const formData = new FormData()
                formData.append("file", uploadedPoster)

                const config: AxiosRequestConfig = {
                    headers: {
                        Authorization: `Bearer ${session!.accessToken}`,
                    },
                }

                const res = (await axios.post(
                    `/api/upload/poster?slug=${filmData.slug}`,
                    formData,
                    config
                )) as IResponse<string>

                if (res.success && res.data) {
                    toast.success(res.message)
                    setPosterObjectURL(URL.createObjectURL(uploadedPoster))
                    revalidateFilmsTag()
                } else {
                    toast.error(res.message)
                }
            }
        })()
    }, [uploadedPoster])

    const handleUploadSubtitle = async () => {
        if (!langSelected) {
            toast.error("Vui lòng chọn ngôn ngữ phụ đề !")
            return
        }

        if (!uploadedSubtitle) {
            toast.error("Vui lòng tải lên phụ đề !")
            return
        }

        const formData = new FormData()
        formData.append("file", uploadedSubtitle)

        const config: AxiosRequestConfig = {
            headers: {
                Authorization: `Bearer ${session!.accessToken}`,
            },
        }

        const res = (await axios.post(
            `/api/upload/subtitle?slug=${filmData.slug}&lang=${langSelected}`,
            formData,
            config
        )) as IResponse<string>

        if (res.success && res.data) {
            toast.success("Tải phụ đề lên thành công !")
            setUploadedSubtitles([
                ...uploadedSubtitles,
                {
                    file: uploadedSubtitle,
                    lang: langSelected,
                },
            ])

            setLangSelected("")
            setUploadedSubtitle(undefined)
            setIsCreateSubtitle(false)
        } else {
            toast.error(res.message)
        }
    }
    const handleDeleteSubtitle = async (lang: string) => {
        const config: AxiosRequestConfig = {
            headers: {
                Authorization: `Bearer ${session!.accessToken}`,
            },
        }

        const res = (await axios.delete(
            `/api/upload/subtitle?slug=${filmData.slug}&lang=${lang}`,
            config
        )) as IResponse<undefined>

        if (res.success) {
            toast.success(res.message)
            const newList = uploadedSubtitles.filter(
                (subtitle) => subtitle.lang !== lang
            )
            // console.log(newList)

            setUploadedSubtitles(newList)
        } else {
            toast.error(res.message)
        }
    }

    const handleCompleteUpload = () => {
        setUploadedFilm(null)
        setUploadedThumbnail(null)
        setUploadedPoster(null)
        setFilmUploadedPercent(0)

        // cần thêm state để lưu revoke, nma thôi kệ, tạm chưa cần thiết
        // update: giờ thì cần rồi đấy
        URL.revokeObjectURL(thumbnailObjectURL)
        URL.revokeObjectURL(posterObjectURL)
        setThumbnailObjectURL("")
        setPosterObjectURL("")

        setIsModalOpen(false)
    }

    return (
        <div className={cn("mt-5 flex flex-col gap-5")}>
            {/* upload film */}
            <div>
                <h3 className="group/field-label peer/field-label flex w-fit items-center gap-2 text-sm leading-snug font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 group-data-[disabled=true]/field:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50 has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary/5 has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col has-[>[data-slot=field]]:rounded-md has-[>[data-slot=field]]:border dark:has-data-[state=checked]:bg-primary/10 [&>*]:data-[slot=field]:p-4">
                    Phim
                </h3>
                {!uploadedFilm ? (
                    <Dropzone
                        key={0}
                        className="mt-3 h-50 transition-opacity duration-500 starting:opacity-0"
                        accept={{ "video/mp4": [".mp4"] }}
                        description="(Định dạng chấp nhận: mp4)"
                        setFileCallback={setUploadedFilm}
                    />
                ) : (
                    <div
                        key={1}
                        className="relative mt-3 flex h-50 w-full animate-slide-in-left rounded-md border border-input px-3 py-2 shadow-xs transition-[color,box-shadow] duration-500 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 data-[placeholder]:text-muted-foreground data-[size=default]:h-9 data-[size=sm]:h-8 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2 dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground"
                    >
                        <div
                            className="absolute top-0 bottom-0 left-0 w-1/2 rounded-md bg-green-200 transition-[width] duration-1000"
                            style={{
                                width: `${filmUploadedPercent}%`,
                            }}
                        ></div>
                        <div className="z-10 m-auto flex flex-col items-center">
                            <div className="flex items-center">
                                <p className="text-[18px] text-neutral-600">
                                    {uploadedFilm.name}
                                </p>
                                <Button
                                    className="cursor-pointer bg-transparent hover:bg-transparent"
                                    onClick={() => {
                                        setUploadedFilm(null)
                                        setFilmUploadedPercent(0)
                                        filmAbortController.abort()
                                    }}
                                >
                                    <CircleX />
                                </Button>
                            </div>
                            <p className="text-[12px] text-neutral-500">{`${Math.round((uploadedFilm.size * filmUploadedPercent) / 100 / 1024)} / ${Math.round(uploadedFilm.size / 1024)} MB`}</p>
                        </div>
                    </div>
                )}
            </div>

            {/* upload thumb, post */}
            <div className="flex gap-5">
                <div className="flex-3">
                    <h3 className="group/field-label peer/field-label flex w-fit items-center gap-2 text-sm leading-snug font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 group-data-[disabled=true]/field:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50 has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary/5 has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col has-[>[data-slot=field]]:rounded-md has-[>[data-slot=field]]:border dark:has-data-[state=checked]:bg-primary/10 [&>*]:data-[slot=field]:p-4">
                        Thumbnail
                    </h3>
                    {thumbnailObjectURL ? (
                        <div
                            key={2}
                            className="relative mt-3 flex h-65 w-full animate-slide-in-left overflow-hidden rounded-md border border-input px-3 py-2 shadow-xs transition-[color,box-shadow] duration-500 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 data-[placeholder]:text-muted-foreground data-[size=default]:h-9 data-[size=sm]:h-8 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2 dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground"
                        >
                            <div className="absolute inset-0">
                                <Image
                                    src={thumbnailObjectURL}
                                    alt="thumbnail"
                                    fill
                                    className="object-cover"
                                />
                            </div>
                            <Button
                                className="absolute top-1 right-1 h-auto cursor-pointer bg-neutral-200/30 backdrop-blur-sm hover:bg-transparent"
                                onClick={() => {
                                    setUploadedThumbnail(null)
                                    setThumbnailObjectURL("")
                                }}
                            >
                                <X className="size-6 text-neutral-700" />
                            </Button>
                        </div>
                    ) : !thumbnailObjectURL && uploadedThumbnail ? (
                        <SimpleLoading
                            key={3}
                            className="mt-3 flex h-65 w-full items-center justify-between gap-2 rounded-md border border-input bg-transparent px-3 py-2 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow,opacity] duration-500 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 data-[placeholder]:text-muted-foreground data-[size=default]:h-9 data-[size=sm]:h-8 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2 dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:ring-destructive/40 starting:opacity-0 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-6 [&_svg:not([class*='text-'])]:text-muted-foreground"
                        />
                    ) : (
                        <Dropzone
                            key={4}
                            className="mt-3 h-65 transition-opacity duration-500 starting:opacity-0"
                            accept={{
                                "image/jpg": [".jpg", ".jpeg"],
                                "image/png": [".png"],
                                "image/webp": [".webp"],
                            }}
                            description="(Định dạng chấp nhận: jpg, jpeg, png, webp)"
                            setFileCallback={setUploadedThumbnail}
                        />
                    )}
                </div>
                <div className="flex-1">
                    <h3 className="group/field-label peer/field-label flex w-fit items-center gap-2 text-sm leading-snug font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 group-data-[disabled=true]/field:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50 has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary/5 has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col has-[>[data-slot=field]]:rounded-md has-[>[data-slot=field]]:border dark:has-data-[state=checked]:bg-primary/10 [&>*]:data-[slot=field]:p-4">
                        Poster
                    </h3>
                    {posterObjectURL ? (
                        <div
                            key={5}
                            className="relative mt-3 flex h-65 animate-slide-in-right overflow-hidden rounded-md border border-input px-3 py-2 shadow-xs transition-[color,box-shadow] duration-500 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 data-[placeholder]:text-muted-foreground data-[size=default]:h-9 data-[size=sm]:h-8 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2 dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground"
                        >
                            <div className="absolute inset-0">
                                <Image
                                    src={posterObjectURL}
                                    alt="thumbnail"
                                    fill
                                    className="object-cover"
                                />
                            </div>
                            <Button
                                className="absolute top-1 right-1 h-auto cursor-pointer bg-neutral-200/30 backdrop-blur-sm hover:bg-transparent"
                                onClick={() => {
                                    setUploadedPoster(null)
                                    setPosterObjectURL("")
                                }}
                            >
                                <X className="size-6 text-neutral-700" />
                            </Button>
                        </div>
                    ) : !posterObjectURL && uploadedPoster ? (
                        <SimpleLoading
                            key={6}
                            className="mt-3 flex h-65 w-full items-center justify-between gap-2 rounded-md border border-input bg-transparent px-3 py-2 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow,opacity] duration-500 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 data-[placeholder]:text-muted-foreground data-[size=default]:h-9 data-[size=sm]:h-8 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2 dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:ring-destructive/40 starting:opacity-0 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-6 [&_svg:not([class*='text-'])]:text-muted-foreground"
                        />
                    ) : (
                        <Dropzone
                            key={7}
                            className="mt-3 h-65 transition-opacity duration-500 starting:opacity-0"
                            accept={{
                                "image/jpg": [".jpg", ".jpeg"],
                                "image/png": [".png"],
                                "image/webp": [".webp"],
                            }}
                            description="(Định dạng chấp nhận: jpg, jpeg, png, webp)"
                            setFileCallback={setUploadedPoster}
                        />
                    )}
                </div>
            </div>

            {/* upload subtitles */}
            <div>
                <h3 className="group/field-label peer/field-label flex w-fit items-center gap-2 text-sm leading-snug font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 group-data-[disabled=true]/field:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50 has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary/5 has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col has-[>[data-slot=field]]:rounded-md has-[>[data-slot=field]]:border dark:has-data-[state=checked]:bg-primary/10 [&>*]:data-[slot=field]:p-4">
                    Phụ đề
                </h3>
                <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3.5">
                    {/* add */}
                    <Card className={cn("h-[166px] bg-white text-neutral-800")}>
                        {!isCreateSubtitle ? (
                            <CardContent
                                key={8}
                                className="flex h-full w-full transition-opacity duration-500 starting:opacity-25"
                            >
                                <Button
                                    className="m-auto h-auto cursor-pointer rounded-full bg-transparent p-4! text-neutral-700 hover:bg-transparent [&_svg]:transition-all [&_svg]:duration-500 [&_svg:not([class*='size-'])]:size-8 hover:[&_svg:not([class*='size-'])]:size-10"
                                    onClick={() => setIsCreateSubtitle(true)}
                                >
                                    <Plus />
                                </Button>
                            </CardContent>
                        ) : (
                            <div
                                key={9}
                                className="transition-opacity duration-500 starting:opacity-25"
                            >
                                <CardHeader>
                                    <CardTitle className="text-base">
                                        <Select
                                            value={langSelected}
                                            onValueChange={setLangSelected}
                                        >
                                            <SelectTrigger className="h-6! min-w-[120px]">
                                                <SelectValue placeholder="Ngôn ngữ" />
                                            </SelectTrigger>
                                            <SelectContent
                                                position="item-aligned"
                                                className="bg-white text-neutral-800"
                                            >
                                                {countries.map((country) => (
                                                    <SelectItem
                                                        key={country.countryId}
                                                        value={
                                                            country.alphaCode
                                                        }
                                                    >
                                                        {country.vietName}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </CardTitle>
                                    <CardAction>
                                        <Button
                                            type="button"
                                            className="h-auto cursor-pointer bg-transparent py-1 pr-0! text-neutral-800 hover:bg-transparent"
                                            onClick={() =>
                                                setIsCreateSubtitle(false)
                                            }
                                        >
                                            <CircleX />
                                        </Button>
                                    </CardAction>
                                </CardHeader>
                                <CardContent className="mt-3">
                                    {!uploadedSubtitle ? (
                                        <Label
                                            key={10}
                                            className="relative flex h-10 w-full rounded-md border border-neutral-400 transition-opacity duration-500 starting:opacity-0"
                                        >
                                            <span className="m-auto">
                                                Tải file lên
                                            </span>

                                            <Input
                                                type="file"
                                                accept="text/vtt"
                                                className="absolute inset-0 h-auto opacity-0"
                                                onChange={(e) => {
                                                    const file =
                                                        e.target.files?.[0]
                                                    setUploadedSubtitle(file)
                                                }}
                                            />
                                        </Label>
                                    ) : (
                                        <div
                                            key={11}
                                            className="flex h-10 items-center transition-opacity duration-500 starting:opacity-0"
                                        >
                                            <p className="line-clamp-1 text-sm text-neutral-600">
                                                {uploadedSubtitle.name}
                                            </p>
                                            <Button
                                                className="cursor-pointer bg-transparent text-neutral-800 hover:bg-transparent"
                                                onClick={() => {
                                                    setUploadedSubtitle(
                                                        undefined
                                                    )
                                                }}
                                            >
                                                <CircleX />
                                            </Button>
                                        </div>
                                    )}
                                    <Button
                                        className="mt-3 h-auto w-full cursor-pointer py-1"
                                        onClick={handleUploadSubtitle}
                                    >
                                        Tạo mới
                                    </Button>
                                </CardContent>
                            </div>
                        )}
                    </Card>

                    {/* view */}
                    {uploadedSubtitles.map((subtitle, index) => (
                        <Card
                            key={index}
                            className={cn(
                                "h-[166px] bg-white text-neutral-800 transition-[height] duration-300"
                            )}
                        >
                            <div className="transition-opacity duration-500 starting:opacity-25">
                                <CardHeader>
                                    <CardTitle className="text-base">
                                        <h2>
                                            {gnrCountryVietName(subtitle.lang)}
                                        </h2>
                                    </CardTitle>
                                    <CardDescription>
                                        <h2 className="line-clamp-4 w-full [word-break:break-all]">
                                            {subtitle.file.name}
                                        </h2>
                                    </CardDescription>
                                    <CardAction>
                                        <Button
                                            className="h-auto cursor-pointer bg-transparent py-1 pr-0! text-neutral-800 hover:bg-transparent"
                                            onClick={() =>
                                                handleDeleteSubtitle(
                                                    subtitle.lang
                                                )
                                            }
                                        >
                                            <X />
                                        </Button>
                                    </CardAction>
                                </CardHeader>
                            </div>
                        </Card>
                    ))}
                </div>
            </div>

            <div className="ml-auto flex w-fit gap-4">
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setIsModalOpen(false)}
                        >
                            Chạy nền
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p className="max-w-42 px-0! [text-wrap:wrap]">
                            Khi ẩn xuống, quá trình tải vẫn tiếp tục diễn ra
                            dưới nền. Vui lòng không chuyển tab tránh quá trình
                            bị gián đoạn
                        </p>
                    </TooltipContent>
                </Tooltip>

                {filmUploadedPercent < 100 && uploadedFilm ? (
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button type="button">Hoàn tất</Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>
                                    Bạn có muốn hoàn tất quá trình tải?
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                    Quá trình tải vẫn đang được diễn ra, nếu bạn
                                    xác nhận hoàn tất, toàn bộ tiến trình sẽ bị
                                    hủy bỏ.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogAction
                                    onClick={handleCompleteUpload}
                                >
                                    Xác nhận hoàn tất
                                </AlertDialogAction>
                                <AlertDialogCancel>
                                    Tiếp tục tải
                                </AlertDialogCancel>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                ) : (
                    <Button type="button" onClick={handleCompleteUpload}>
                        Hoàn tất
                    </Button>
                )}
            </div>
        </div>
    )
}
