import {
    IconMinus,
    IconTrendingDown,
    IconTrendingUp,
} from "@tabler/icons-react"

import { Badge } from "@/components/ui/badge"
import {
    Card,
    CardAction,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { toast } from "sonner"
import { redirect } from "next/navigation"
import { sendRequest } from "@/utils/fetch.wrapper"
import { convertCurrency } from "@/utils/utils"
import { cn } from "@/lib/utils"
import { GoogleGenAI } from "@google/genai"

interface Props {
    className?: string
}

export default async function DashboardHomeCardSession({ className }: Props) {
    const session = await getServerSession(authOptions)
    const user = session?.user
    const ai = new GoogleGenAI({
        apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY,
    })

    if (!session || !user || user.role !== "ADMIN") {
        // toast.warning("Bạn không có quyền truy cập trang này !")
        redirect("/")
    }

    const currentMonth = new Date().getMonth() + 1
    const currentYear = new Date().getFullYear()

    const statisticsDataThisMonth = await sendRequest<IResponse<IStatistics>>({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/statistics`,
        method: "GET",
        headers: {
            Authorization: `Bearer ${session.accessToken}`,
        },
        queryParams: {
            startDate: `${currentYear}-${currentMonth}-01`,
            endDate: `${currentYear}-${currentMonth}-30`,
            period: "month",
        },
    }).then((res) => res.data)

    const statisticsDataLastMonth = await sendRequest<IResponse<IStatistics>>({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/statistics`,
        method: "GET",
        headers: {
            Authorization: `Bearer ${session.accessToken}`,
        },
        queryParams: {
            startDate: `${currentYear}-${currentMonth - 1 + (12 % 12)}-01`,
            endDate: `${currentYear}-${currentMonth - 1 + (12 % 12)}-30`,
            period: "month",
        },
    }).then((res) => res.data)

    if (!statisticsDataThisMonth || !statisticsDataLastMonth) {
        return "Lỗi fetch data !"
    }

    // all calculators
    const calcGrowth = (
        type:
            | "totalRevenue"
            | "totalTransactions"
            | "totalUsers"
            | "totalSubscribers"
    ) => {
        return statisticsDataLastMonth.general[type] === 0
            ? 0
            : Math.round(
                  (statisticsDataThisMonth.general[type] -
                      statisticsDataLastMonth.general[type]) /
                      statisticsDataLastMonth.general[type]
              )
    }
    const revenueGrowth = calcGrowth("totalRevenue")
    const transactionsGrowth = calcGrowth("totalTransactions")
    const usersGrowth = calcGrowth("totalUsers")
    const subscribersGrowth = calcGrowth("totalSubscribers")

    // display helper
    const generateGrowthIndicator = (value: number, className?: string) =>
        revenueGrowth > 0 ? (
            <IconTrendingUp className={cn(className)} />
        ) : revenueGrowth === 0 ? (
            <IconMinus className={cn(className)} />
        ) : (
            <IconTrendingDown className={cn(className)} />
        )

    // fallback
    const generateAppreciation = (value: number) => {
        let revenue, transactions, users, subscribers
        switch (true) {
            case value > 0:
                revenue = "Tăng trưởng trong tháng này "
                transactions = `Tăng ${Math.round(value / statisticsDataLastMonth.general.totalTransactions)}% tháng này`
                users = "Số người dùng có xu hướng tăng"
                subscribers = "Số hội viên hoạt động tăng"
                break
            case value === 0:
                revenue = "Không đổi trong tháng này "
                transactions = `Không đổi trong tháng này`
                users = "Không đổi trong tháng này"
                subscribers = "Không đổi trong tháng này"
                break
            case value < 0:
                revenue = "Sụt giảm trong tháng này "
                transactions = `Giảm ${Math.round(value / statisticsDataLastMonth.general.totalTransactions)}% tháng này`
                users = "Số người dùng có xu hướng giảm"
                subscribers = "Số hội viên giảm"
                break

            default:
                break
        }
        return { revenue, transactions, users, subscribers }
    }

    // Trả kết quả khá cùi, chắc do prompt chưa chuẩn
    // const response = await ai.models.generateContent({
    //     model: "gemini-2.5-flash",
    //     contents: `Dựa vào dữ liệu thống kê lần lượt của tháng trước và tháng này ở dạng json object: ${JSON.stringify(statisticsDataLastMonth.general)}, ${JSON.stringify(statisticsDataThisMonth.general)}, hãy trả về dữ liệu ngắn gọn dạng json object để render lên front-end. Yêu cầu: với mỗi 1 tiêu chí trong 4 tiêu chí: totalRevenue, totalTransactions, totalUsers, totalActiveUsers, hãy trả về đánh giá (tăng hay giảm, ổn định hay không ổn định, tăng mạnh hay nhẹ, v.v..) và chú ý (chú ý cho admin) (ngắn gọn, đánh giá và chú ý nhỏ hơn 5 từ). Chỉ trả dữ liệu json object thuần, không cần trả lời gì thêm. Dữ liệu json có dạng: {totalRevenue: {appreciation: "", attention: ""}, ....}`,
    // })
    // console.log(response.text)

    const templateObject = {
        revenue: {
            appreciation: "Short appreciation",
            attention: "Short attention",
        },
        transactions: {
            appreciation: "Short appreciation",
            attention: "Short attention",
        },
        users: {
            appreciation: "Short appreciation",
            attention: "Short attention",
        },
        subscribers: {
            appreciation: "Short appreciation",
            attention: "Short attention",
        },
    }
    let resultObj: typeof templateObject = {
        revenue: {
            appreciation: "Chưa đủ dữ liệu",
            attention: "Chưa đủ dữ liệu",
        },
        transactions: {
            appreciation: "Chưa đủ dữ liệu",
            attention: "Chưa đủ dữ liệu",
        },
        users: {
            appreciation: "Chưa đủ dữ liệu",
            attention: "Chưa đủ dữ liệu",
        },
        subscribers: {
            appreciation: "Chưa đủ dữ liệu",
            attention: "Chưa đủ dữ liệu",
        },
    }
    const prompt = `Dựa vào đối tượng mẫu này ${JSON.stringify(templateObject)}, cùng với dữ liệu phân tích tháng trước: ${JSON.stringify(statisticsDataLastMonth)} và tháng này: ${JSON.stringify(statisticsDataThisMonth)}, hãy sinh ra đối tượng đánh giá mới theo đối tượng mẫu để render lên front-end. Trong đó: các key đối tượng ngoài cùng là từng tiêu chí tương ứng trong dữ liệu đầu vào, trong mỗi đối tượng con: appreciation là đánh giá về hướng phát triển, attention là chú ý cho admin, 2 tiêu chỉ này cần là tiếng Việt và ngắn gọn (nhỏ hơn hoặc bằng 7 từ và khoảng dưới 25 ký tự tính cả dấu cách ). Nếu chưa đủ dữ liệu kết quả đầu vào ( cố gắng không rơi vào trường hợp này ), trả về đối tượng theo mẫu với appeciation và attention là "Chưa đủ dữ liệu" cho cả 4 tiêu chí. Ngược lại khi đủ dữ liệu ( cố gắng rơi vào trường hợp này ) chỉ trả về nguyên đối tượng theo cấu trúc định sẵn, chắc chắng rằng không trả thêm ký tự thừa, không chứa markdown, không chứa ký tự đặc biệt để parse JSON bằng JSON.stringify() `

    try {
        const response = await ai.models.generateContent({
            model: process.env.NEXT_PUBLIC_GEMINI_MODEL || "gemini-2.5-flash",
            contents: prompt,
        })
        // console.log(response.text)

        if (!response.text) {
            throw "Không có kết quả"
        }

        resultObj = JSON.parse(response.text)
    } catch (error) {
        console.warn(error)
    }

    return (
        // <div className={cn("grid grid-cols-4 gap-4 *:bg-neutral-50! *:text-neutral-900 *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4", className)}>
        //     <Card className="@container/card">
        //         <CardHeader>
        //             <div className="flex justify-between">
        //                 <CardDescription>Tổng doanh thu</CardDescription>
        //                 <Badge variant="outline">
        //                     {generateGrowthIndicator(revenueGrowth)}
        //                     {revenueGrowth}%
        //                 </Badge>
        //             </div>
        //             <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
        //                 {convertCurrency(
        //                     statisticsDataThisMonth.general.totalRevenue
        //                 )}
        //             </CardTitle>
        //         </CardHeader>
        //         <CardFooter className="flex-col items-start gap-1.5 text-sm">
        //             <div className="line-clamp-1 flex gap-2 font-medium">
        //                 {generateAppreciation(revenueGrowth).revenue}
        //                 {generateGrowthIndicator(revenueGrowth, "size-4 ml-auto inline-block")}
        //             </div>
        //             <div className="text-muted-foreground">
        //                 Tình hình kinh tế tháng vừa qua
        //             </div>
        //         </CardFooter>
        //     </Card>
        //     <Card className="@container/card">
        //         <CardHeader>
        //             <CardDescription>Số giao dịch</CardDescription>
        //             <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
        //                 {statisticsDataThisMonth.general.totalTransactions}
        //             </CardTitle>
        //             <CardAction>
        //                 <Badge variant="outline">
        //                     {generateGrowthIndicator(transactionsGrowth)}
        //                     {transactionsGrowth}%
        //                 </Badge>
        //             </CardAction>
        //         </CardHeader>
        //         <CardFooter className="flex-col items-start gap-1.5 text-sm">
        //             <div className="line-clamp-1 flex gap-2 font-medium">
        //                 {generateAppreciation(transactionsGrowth).transactions}
        //                 {generateGrowthIndicator(transactionsGrowth, "size-4 ml-auto inline-block")}
        //             </div>
        //             <div className="text-muted-foreground">
        //                 Tổng số giao dịch được thực hiện
        //             </div>
        //         </CardFooter>
        //     </Card>
        //     <Card className="@container/card">
        //         <CardHeader>
        //             <CardDescription>Số người dùng</CardDescription>
        //             <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
        //                 {statisticsDataThisMonth.general.totalUsers}
        //             </CardTitle>
        //             <CardAction>
        //                 <Badge variant="outline">
        //                     {generateGrowthIndicator(usersGrowth)}
        //                     {usersGrowth}%
        //                 </Badge>
        //             </CardAction>
        //         </CardHeader>
        //         <CardFooter className="flex-col items-start gap-1.5 text-sm">
        //             <div className="line-clamp-1 flex gap-2 font-medium">
        //                 {generateAppreciation(usersGrowth).users}
        //                 {generateGrowthIndicator(usersGrowth, "size-4 ml-auto inline-block")}
        //             </div>
        //             <div className="text-muted-foreground">
        //                 Số người dùng đăng ký mới
        //             </div>
        //         </CardFooter>
        //     </Card>
        //     <Card className="@container/card">
        //         <CardHeader>
        //             <CardDescription>Hội viên</CardDescription>
        //             <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
        //                 {statisticsDataThisMonth.general.totalSubscribers}
        //             </CardTitle>
        //             <CardAction>
        //                 <Badge variant="outline">
        //                     {generateGrowthIndicator(subscribersGrowth)}
        //                     {subscribersGrowth}%
        //                 </Badge>
        //             </CardAction>
        //         </CardHeader>
        //         <CardFooter className="flex-col items-start gap-1.5 text-sm">
        //             <div className="line-clamp-1 flex gap-2 font-medium">
        //                 {generateAppreciation(subscribersGrowth).subscribers}
        //                 {generateGrowthIndicator(subscribersGrowth, "size-4 ml-auto inline-block")}
        //             </div>
        //             <div className="text-muted-foreground">
        //                 Tổng số hội viên mới
        //             </div>
        //         </CardFooter>
        //     </Card>
        // </div>
        <div
            className={cn(
                "grid grid-cols-4 gap-4 *:bg-neutral-50! *:text-neutral-900 *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4",
                className
            )}
        >
            <Card className="@container/card">
                <CardHeader>
                    <div className="flex justify-between">
                        <CardDescription>Tổng doanh thu</CardDescription>
                        <Badge variant="outline">
                            {generateGrowthIndicator(revenueGrowth)}
                            {revenueGrowth}%
                        </Badge>
                    </div>
                    <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                        {convertCurrency(
                            statisticsDataThisMonth.general.totalRevenue
                        )}
                    </CardTitle>
                </CardHeader>
                <CardFooter className="flex-col items-start gap-1.5 text-sm">
                    <div className="line-clamp-1 flex gap-2 font-medium">
                        {resultObj.revenue.appreciation}
                        {generateGrowthIndicator(
                            revenueGrowth,
                            "size-4 ml-auto inline-block"
                        )}
                    </div>
                    <div className="text-muted-foreground">
                        {resultObj.revenue.attention}
                    </div>
                </CardFooter>
            </Card>
            <Card className="@container/card">
                <CardHeader>
                    <CardDescription>Số giao dịch</CardDescription>
                    <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                        {statisticsDataThisMonth.general.totalTransactions}
                    </CardTitle>
                    <CardAction>
                        <Badge variant="outline">
                            {generateGrowthIndicator(transactionsGrowth)}
                            {transactionsGrowth}%
                        </Badge>
                    </CardAction>
                </CardHeader>
                <CardFooter className="flex-col items-start gap-1.5 text-sm">
                    <div className="line-clamp-1 flex gap-2 font-medium">
                        {resultObj.transactions.appreciation}
                        {generateGrowthIndicator(
                            transactionsGrowth,
                            "size-4 ml-auto inline-block"
                        )}
                    </div>
                    <div className="text-muted-foreground">
                        {resultObj.transactions.attention}
                    </div>
                </CardFooter>
            </Card>
            <Card className="@container/card">
                <CardHeader>
                    <CardDescription>Số người dùng</CardDescription>
                    <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                        {statisticsDataThisMonth.general.totalUsers}
                    </CardTitle>
                    <CardAction>
                        <Badge variant="outline">
                            {generateGrowthIndicator(usersGrowth)}
                            {usersGrowth}%
                        </Badge>
                    </CardAction>
                </CardHeader>
                <CardFooter className="flex-col items-start gap-1.5 text-sm">
                    <div className="line-clamp-1 flex gap-2 font-medium">
                        {resultObj.users.appreciation}
                        {generateGrowthIndicator(
                            usersGrowth,
                            "size-4 ml-auto inline-block"
                        )}
                    </div>
                    <div className="text-muted-foreground">
                        {resultObj.users.attention}
                    </div>
                </CardFooter>
            </Card>
            <Card className="@container/card">
                <CardHeader>
                    <CardDescription>Hội viên</CardDescription>
                    <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                        {statisticsDataThisMonth.general.totalSubscribers}
                    </CardTitle>
                    <CardAction>
                        <Badge variant="outline">
                            {generateGrowthIndicator(subscribersGrowth)}
                            {subscribersGrowth}%
                        </Badge>
                    </CardAction>
                </CardHeader>
                <CardFooter className="flex-col items-start gap-1.5 text-sm">
                    <div className="line-clamp-1 flex gap-2 font-medium">
                        {resultObj.subscribers.appreciation}

                        {generateGrowthIndicator(
                            subscribersGrowth,
                            "size-4 ml-auto inline-block"
                        )}
                    </div>
                    <div className="text-muted-foreground">
                        {resultObj.subscribers.attention}
                    </div>
                </CardFooter>
            </Card>
        </div>
    )
}
