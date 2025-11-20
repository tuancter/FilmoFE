import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import getCroppedImg, { IImage } from "@/utils/cropImage"
import { Dispatch, SetStateAction, useState } from "react"
import Cropper, { Area, Point } from "react-easy-crop"
import { Slider } from "@/components/ui/slider"
import { useSession } from "next-auth/react"
import { sendFileRequest, sendRequest } from "@/utils/fetch.wrapper"
import { toast } from "sonner"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { gnrAvatarURL, sleep } from "@/utils/utils"
import { MoveLeft, RotateCw, RulerDimensionLine } from "lucide-react"
import { revalidateActorsTag } from "@/app/server_function/action"

interface Props {
    className: string
    actorData: IActor
    setIsChangeAvatarModalOpen: Dispatch<SetStateAction<boolean>>
    setIsModalOpen: Dispatch<SetStateAction<boolean>>
}

interface IUploadedFile {
    URL: string
    fileName: string
}

export default function ActorUpdateAvatarForm({
    className,
    actorData,
    setIsChangeAvatarModalOpen,
    setIsModalOpen,
}: Props) {
    const { data: session } = useSession()

    const [uploadedFile, setUploadedFile] = useState<IUploadedFile | null>(null)

    const [crop, setCrop] = useState<Point>({ x: 0, y: 0 })
    const [rotation, setRotation] = useState(0)
    const [zoom, setZoom] = useState(1)
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area>({
        width: 0,
        height: 0,
        x: 0,
        y: 0,
    })
    // const [croppedImage, setCroppedImage] = useState<string | null>(null) // có thể dùng cho upload film thumb && poster

    const onCropComplete = (croppedArea: Area, croppedAreaPixels: Area) => {
        setCroppedAreaPixels(croppedAreaPixels)
    }

    const handleSubmitAvatar = async () => {
        try {
            if (!uploadedFile) {
                throw new Error("Không thể đọc ảnh đã tải lên")
            }

            const croppedImage = await getCroppedImg(
                uploadedFile.URL,
                croppedAreaPixels,
                rotation
            )

            if (!croppedImage) {
                throw new Error("Không thể xử lý ảnh")
            }

            const formData = new FormData()
            const cropImageBlob = await fetch(croppedImage).then((res) =>
                res.blob()
            )
            formData.append("file", cropImageBlob, uploadedFile.fileName) // 'file' is the field name on the server

            const res = await sendFileRequest<IResponse<string>>({
                url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/upload/avatar`,
                method: "POST",
                headers: {
                    Authorization: `Bearer ${session!.accessToken}`,
                },
                queryParams: {
                    type: "actor",
                    id: actorData.id,
                },
                body: formData,
            })

            if (!res.success || !res.data) {
                toast.error(res.message)
                return
            }

            setIsChangeAvatarModalOpen(false)
            setIsModalOpen(false)
            await sleep(200) // tránh flick modal
            revalidateActorsTag()

            toast.success("Cập nhật avatar thành công")
            URL.revokeObjectURL(uploadedFile.URL)
        } catch (e) {
            console.error(e)
        }
    }

    const handleUploadCurrentAvatar = () => {
        if (!actorData.avatarURL) {
            toast.warning("Hiện diễn viên chưa có ảnh đại diện !")
        } else {
            setUploadedFile({
                URL: gnrAvatarURL(actorData.avatarURL),
                fileName: actorData.avatarURL,
            })
        }
    }

    return (
        <div
            className={cn(
                className,
                "overflow-hidden transition-[height] duration-400",
                uploadedFile ? "h-[544px]" : "h-[180px]"
            )}
        >
            {!uploadedFile ? (
                <div className="animate-slide-in-left">
                    <div className="mt-3">
                        <Label className="relative flex h-30 w-full rounded-xl border border-neutral-600">
                            <span className="m-auto">
                                Nhấn để tải lên hoặc kéo ảnh vào đây
                            </span>

                            <Input
                                type="file"
                                accept="image/png, image/jpeg, image/webp"
                                className="absolute inset-0 h-auto opacity-0"
                                onChange={(e) => {
                                    const file = e.target.files?.[0]
                                    if (!file) {
                                        toast.error("Upload file bị lỗi !")
                                    } else {
                                        setUploadedFile({
                                            URL: URL.createObjectURL(file),
                                            fileName: file.name,
                                        })
                                    }
                                }}
                            />
                        </Label>
                        {actorData.avatarURL && (
                            <Button
                                className="mt-3 ml-auto block cursor-pointer bg-transparent text-[12px] text-neutral-800 hover:bg-transparent"
                                onClick={handleUploadCurrentAvatar}
                            >
                                Chỉnh sửa ảnh hiện tại
                            </Button>
                        )}
                    </div>
                </div>
            ) : (
                <div className="animate-slide-in-right">
                    <Button
                        className="cursor-pointer bg-transparent pl-0! text-neutral-800 hover:bg-transparent"
                        onClick={() => setUploadedFile(null)}
                    >
                        <MoveLeft />
                    </Button>
                    <div className="relative mt-3 aspect-square w-96 overflow-hidden rounded-sm">
                        <Cropper
                            image={uploadedFile.URL}
                            crop={crop}
                            rotation={rotation}
                            zoom={zoom}
                            aspect={1 / 1}
                            cropShape="round"
                            onCropChange={setCrop}
                            onRotationChange={setRotation}
                            onCropComplete={onCropComplete}
                            onZoomChange={setZoom}
                        />
                    </div>
                    <div className="mt-3 *:flex *:items-center *:gap-3 *:nth-[2]:mt-1.5">
                        <div>
                            <div
                                className="cursor-pointer hover:text-primary-color"
                                onClick={() => setZoom(((zoom + 1) % 3) + 1)}
                            >
                                <RulerDimensionLine size={22} />
                            </div>
                            <Slider
                                value={[zoom]}
                                onValueChange={(value) => setZoom(value[0])}
                                min={1}
                                max={3}
                                step={0.01}
                                className="**:data-[slot=slider-range]:bg-blue-600"
                            />
                        </div>
                        <div>
                            <div
                                className="cursor-pointer hover:text-primary-color"
                                onClick={() =>
                                    setRotation((rotation + 90) % 360)
                                }
                            >
                                <RotateCw size={22} />
                            </div>
                            <Slider
                                value={[rotation]}
                                onValueChange={(value) => setRotation(value[0])}
                                min={0}
                                max={360}
                                step={1}
                                className="**:data-[slot=slider-range]:bg-blue-600"
                            />
                        </div>
                        <Button
                            className="mt-3 ml-auto block"
                            onClick={handleSubmitAvatar}
                        >
                            Cập nhật
                        </Button>
                    </div>
                </div>
            )}
        </div>
    )
}
