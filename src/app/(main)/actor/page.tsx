import ActorView from "@/components/layout/actor/actor-view"
import { Metadata } from "next"

export const metadata: Metadata = {
    title: "Filmo - Diễn viên",
    description: "Danh sách diễn viên",
}

export default async function ActorPage() {
    return (
        <div className="mb-15 flex flex-col px-10">
            <h1 className="mt-30 text-3xl font-bold">Diễn viên</h1>
            <ActorView className="mt-10" />
        </div>
    )
}
