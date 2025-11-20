"use client"

import {
    Area,
    AreaChart,
    CartesianGrid,
    Line,
    LineChart,
    XAxis,
} from "recharts"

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
    newUsers: {
        label: "newUsers",
        color: "var(--chart-1)",
    },
} satisfies ChartConfig

interface Props {
    className?: string
    statisticsData: IStatistics
}

export default function DashboardHomeChartNewUsers({
    className,
    statisticsData,
}: Props) {
    const chartData = statisticsData.newUsersByPeriod.map((item) => ({
        Ngày: `${new Date(item.date).getDate()}/${new Date(item.date).getMonth() + 1}`,
        "Số lượng": item.count,
    }))

    return (
        <Card className={cn("bg-white text-neutral-800", className)}>
            <CardHeader>
                <CardTitle>Biểu đồ số người dùng đăng ký mới</CardTitle>
                <CardDescription>
                    {`Dữ liệu trong khoảng ngày ${new Date(statisticsData.metadata.startDate).toLocaleDateString("vi")} - ${new Date(statisticsData.metadata.endDate).toLocaleDateString("vi")} `}
                </CardDescription>
            </CardHeader>
            <CardContent className="w-full">
                <ChartContainer
                    config={chartConfig}
                    className="max-h-[300px] w-full"
                >
                    <LineChart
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
                            // tickFormatter={(value) => value.slice(0, 3)}
                        />
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent hideLabel />}
                        />
                        <Line
                            dataKey="Số lượng"
                            type="monotone"
                            stroke="var(--color-newUsers)"
                            strokeWidth={2}
                            dot={false}
                        />
                    </LineChart>
                </ChartContainer>
            </CardContent>
            {/* <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 leading-none font-medium">
          Trending up by 5.2% this month <TrendingUp className="h-4 w-4" />
        </div>
        <div className="text-muted-foreground leading-none">
          Showing total visitors for the last 6 months
        </div>
      </CardFooter> */}
        </Card>
    )
}
