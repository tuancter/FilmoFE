import DashboardTopicContent from "@/components/layout/dashboard/topic/dashboard-topic-content"

export default function DashboardUserPage({
    params,
    searchParams,
}: {
    params: Promise<{ slug: string }>
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    return (
        <div className="container mx-auto">
            <h1 className="mb-1 text-2xl font-semibold">Quản lý chủ đề</h1>
            <DashboardTopicContent className="mt-5" />
        </div>
    )
}
