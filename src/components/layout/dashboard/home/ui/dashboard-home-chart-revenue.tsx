"use client"

import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"

import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    ChartConfig,
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from "@/components/ui/chart"
import { cn } from "@/lib/utils"

export const description = "A simple area chart"

const chartConfig = {
    revenue: {
        label: "revenue",
        color: "var(--chart-1)",
    },
} satisfies ChartConfig

interface Props {
    className?: string
    statisticsData: IStatistics
}

export default function DashboardHomeChartRevenue({
    className,
    statisticsData,
}: Props) {
    const chartData = statisticsData.revenueByPeriod.map((item) => ({
        Ngày: `${new Date(item.date).getDate()}/${new Date(item.date).getMonth() + 1}`,
        "Doanh thu": item.amount,
    }))

    return (
        <Card className={cn("bg-white text-neutral-800", className)}>
            <CardHeader>
                <CardTitle>Biều đồ tổng doanh thu</CardTitle>
                <CardDescription>
                    {`Doanh thu trong giai đoạn ${new Date(statisticsData.metadata.startDate).toLocaleDateString("vi")} - ${new Date(statisticsData.metadata.endDate).toLocaleDateString("vi")} `}
                </CardDescription>
            </CardHeader>
            <CardContent className="w-full">
                <ChartContainer
                    config={chartConfig}
                    className="max-h-[370px] w-full"
                >
                    <AreaChart
                        accessibilityLayer
                        data={chartData}
                        margin={{
                            left: 12,
                            right: 12,
                        }}
                    >
                        <CartesianGrid vertical={false} />
                        <XAxis
                            dataKey="Ngày"
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                            // tickFormatter={(value) => value.slice(0, 6)}
                        />
                        <ChartTooltip
                            cursor={false}
                            content={
                                <ChartTooltipContent
                                    className="min-w-40"
                                    indicator="line"
                                />
                            }
                        />
                        <Area
                            dataKey="Doanh thu"
                            type="monotone"
                            fill="var(--color-revenue)"
                            fillOpacity={0.4}
                            stroke="var(--color-revenue)"
                        />
                    </AreaChart>
                </ChartContainer>
            </CardContent>
            {/* <CardFooter>
                <div className="flex w-full items-start gap-2 text-sm">
                    <div className="grid gap-2">
                        <div className="flex items-center gap-2 leading-none font-medium">
                            Trending up by 5.2% this month{" "}
                            <TrendingUp className="h-4 w-4" />
                        </div>
                        <div className="flex items-center gap-2 leading-none text-muted-foreground">
                            January - June 2024
                        </div>
                    </div>
                </div>
            </CardFooter> */}
        </Card>
    )
}
