import { cn } from "@/lib/utils"
import { LoaderCircle } from "lucide-react"

interface Props {
    className?: string
    text?: string
}

export default function SimpleLoading({ className, text }: Props) {
    return (
        <div className={cn("flex", className)}>
            <div className="m-auto">
                <LoaderCircle className="mx-auto block animate-spin" />
                {text && <p className="mt-3 text-base-color">{text}</p>}
            </div>
        </div>
    )
}
