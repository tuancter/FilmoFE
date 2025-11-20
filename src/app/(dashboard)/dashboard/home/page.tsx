import DashboardHomeCardSession from "@/components/layout/dashboard/home/dashboard-home-card-session"
import DashboardHomeChartSession from "@/components/layout/dashboard/home/dashboard-home-chart-session"
import SimpleLoading from "@/components/shared/simple-loading"
import { Suspense } from "react"

export default async function DashboardHomePage({
    params,
    searchParams,
}: {
    params: Promise<{ slug: string }>
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    return (
        <div
            key={1}
            className="transition-opacity duration-500 starting:opacity-0"
        >
            <Suspense
                fallback={
                    <SimpleLoading
                        key={0}
                        className="h-[186px] transition-opacity duration-500 starting:opacity-0"
                        text="Đang sinh nội dung tổng quan, vui lòng chờ trong giây lát !"
                    />
                }
            >
                <DashboardHomeCardSession
                    key={1}
                    className="transition-opacity duration-500 starting:opacity-0"
                />
            </Suspense>
            <DashboardHomeChartSession className="mt-5" />
        </div>
    )
}
