"use client"

import { ChartNoAxesGantt, ChevronDownIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { sendRequest } from "@/utils/fetch.wrapper"
import { useSession } from "next-auth/react"
import { formatDate } from "@/utils/utils"
import { toast } from "sonner"
import DashboardHomeChartRevenue from "./ui/dashboard-home-chart-revenue"
import DashboardHomeChartNewUsers from "./ui/dashboard-home-chart-new-users"
import DashboardHomeChartPlanBreakDown from "./ui/dashboard-home-chart-plan-breakdown"

interface Props {
    className?: string
}

export default function DashboardHomeChartSession({ className }: Props) {
    const { data: session } = useSession()
    const [startDateSelectOpen, setStartDateSelectOpen] = useState(false)
    const [startDate, setStartDate] = useState<Date | undefined>(
        new Date(Date.now() - 1000 * 3600 * 24 * 9)
    )
    const [endDateSelectOpen, setEndDateSelectOpen] = useState(false)
    const [endDate, setEndDate] = useState<Date | undefined>(new Date())
    const [selectedPeriod, setSelectedPeriod] = useState("day")
    const [statisticsData, setStatisticsData] = useState<IStatistics | null>(
        null
    )
    const [isLoading, setIsLoading] = useState(false)

    useEffect(() => {
        ;(async () => {
            const res = await sendRequest<IResponse<IStatistics>>({
                url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/statistics`,
                method: "GET",
                headers: {
                    Authorization: `Bearer ${session!.accessToken}`,
                },
                queryParams: {
                    startDate: formatDate(startDate),
                    endDate: formatDate(endDate),
                    period: selectedPeriod,
                },
            })

            if (res && res.data) {
                setStatisticsData(res.data)
            } else {
                toast.error(res.message)
            }
        })()
    }, [startDate, endDate, selectedPeriod])

    return (
        <div className={cn("px-6", className)}>
            <div className="ml-auto flex w-fit gap-3">
                <Popover
                    open={startDateSelectOpen}
                    onOpenChange={setStartDateSelectOpen}
                >
                    <PopoverTrigger asChild>
                        <Button
                            variant="outline"
                            id="date"
                            className="w-36 justify-between font-normal"
                        >
                            {startDate
                                ? startDate.toLocaleDateString("vi")
                                : "Ngày bắt đầu"}
                            <ChevronDownIcon />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent
                        className="w-auto overflow-hidden bg-white p-0 text-neutral-800"
                        align="start"
                    >
                        <Calendar
                            mode="single"
                            selected={startDate}
                            captionLayout="dropdown"
                            onSelect={(date) => {
                                setStartDate(date)
                                setStartDateSelectOpen(false)
                            }}
                        />
                    </PopoverContent>
                </Popover>
                <Popover
                    open={endDateSelectOpen}
                    onOpenChange={setEndDateSelectOpen}
                >
                    <PopoverTrigger asChild>
                        <Button
                            variant="outline"
                            id="date"
                            className="w-36 justify-between font-normal"
                        >
                            {endDate
                                ? endDate.toLocaleDateString("vi")
                                : "Ngày kết thúc"}
                            <ChevronDownIcon />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent
                        className="w-auto overflow-hidden bg-white p-0 text-neutral-800"
                        align="center"
                    >
                        <Calendar
                            mode="single"
                            selected={endDate}
                            captionLayout="dropdown"
                            onSelect={(date) => {
                                setEndDate(date)
                                setEndDateSelectOpen(false)
                            }}
                        />
                    </PopoverContent>
                </Popover>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="min-w-[92px]">
                            <ChartNoAxesGantt />{" "}
                            {selectedPeriod === "day" ? "Ngày" : "Tháng"}{" "}
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="w-30 bg-white text-neutral-800"
                        align="end"
                    >
                        <DropdownMenuLabel>Phân khoảng</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuRadioGroup
                            value={selectedPeriod}
                            onValueChange={setSelectedPeriod}
                        >
                            <DropdownMenuRadioItem value="day">
                                Ngày
                            </DropdownMenuRadioItem>
                            <DropdownMenuRadioItem value="month">
                                Tháng
                            </DropdownMenuRadioItem>
                        </DropdownMenuRadioGroup>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
            {statisticsData && (
                <div className="mt-3">
                    <DashboardHomeChartRevenue
                        statisticsData={statisticsData}
                    />
                    <div className="mt-3 mb-2.5 flex gap-3">
                        <DashboardHomeChartNewUsers
                            statisticsData={statisticsData}
                            className="flex-2"
                        />
                        <DashboardHomeChartPlanBreakDown
                            statisticsData={statisticsData}
                            className="flex-1"
                        />
                    </div>
                </div>
            )}
        </div>
    )
}
