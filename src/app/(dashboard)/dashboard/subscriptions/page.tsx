import DashboardSubscriptionContent from "@/components/layout/dashboard/subscription/dashboard-subscription-content"

export default function DashboardUserPage({
    params,
    searchParams,
}: {
    params: Promise<{ slug: string }>
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    return (
        <div className="container mx-auto">
            <h1 className="mb-1 text-2xl font-semibold">Quản lý gói đăng ký</h1>
            <DashboardSubscriptionContent className="mt-5" />
        </div>
    )
}
