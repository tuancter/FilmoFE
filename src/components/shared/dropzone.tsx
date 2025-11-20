import { cn } from "@/lib/utils"
import React, { Dispatch, SetStateAction, useCallback } from "react"
import { Accept, useDropzone } from "react-dropzone"

interface Props {
    className?: string
    accept: Accept
    description: string
    setFileCallback:
        | Dispatch<SetStateAction<File | null>>
        | ((file: File) => void)
}

export default function Dropzone({
    className,
    accept,
    description,
    setFileCallback,
}: Props) {
    const onDrop = useCallback((acceptedFiles: File[]) => {
        setFileCallback(acceptedFiles[0])
    }, [])
    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept,
    })

    return (
        <div
            {...getRootProps({
                className: cn(
                    "w-full h-50 border border-dashed border-base-color flex bg-base-color/20 cursor-pointer rounded-md",
                    isDragActive && "border-base-color/30",
                    className
                ),
            })}
        >
            <input {...getInputProps({ className: "" })} />
            <div
                className={cn(
                    "m-auto cursor-pointer px-2 font-bold text-base-color"
                )}
            >
                {isDragActive ? (
                    <p>Thả tại đây ...</p>
                ) : (
                    <>
                        <p className="text-center">
                            Kéo và thả file vào đây, hoặc nhấn để tải lên
                        </p>
                        <p className="text-center text-[12px] font-normal">
                            {description}
                        </p>
                    </>
                )}
            </div>
        </div>
    )
}
