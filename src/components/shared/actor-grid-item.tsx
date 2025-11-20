import { cn } from "@/lib/utils"
import { gnrAvatarURL, gnrSlugURL } from "@/utils/utils"
import Image from "next/image"
import Link from "next/link"

interface Props {
    className?: string
    actorData: IActor
}

export default function ActorGridItem({ className, actorData }: Props) {
    return (
        <Link
            key={actorData.id}
            className={cn("group relative", className)}
            href={`/actor/${gnrSlugURL(actorData.name, actorData.id)}`}
        >
            <Image
                src={gnrAvatarURL(actorData.avatarURL)}
                alt="actor image"
                fill
                className="rounded-md object-cover transition-[filter] duration-400 group-hover:brightness-90"
                priority
                sizes="hihi"
            />
            <div className="absolute inset-x-0 bottom-0 h-10 bg-[linear-gradient(0deg,#191b24,transparent)]"></div>
            <div className="absolute inset-x-0 bottom-1">
                <p className="text-center text-neutral-50/80">
                    {actorData.name}
                </p>
            </div>
        </Link>
    )
}
