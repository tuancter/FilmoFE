import { cn } from "@/lib/utils"
import { sendRequest } from "@/utils/fetch.wrapper"
import { ChevronRight } from "lucide-react"
import Link from "next/link"
import { size } from "zod"

const gradientList = [
    "linear-gradient(225deg, rgba(145, 140, 127, 1.000) 0.000%, rgba(103, 109, 146, 1.000) 50.000%, rgba(6, 62, 128, 1.000) 100.000%)",
    "linear-gradient(45deg, rgba(39, 61, 81, 1.000) 0.000%, rgba(33, 73, 115, 1.000) 16.667%, rgba(34, 96, 152, 1.000) 33.333%, rgba(43, 126, 184, 1.000) 50.000%, rgba(57, 157, 205, 1.000) 66.667%, rgba(73, 184, 209, 1.000) 83.333%, rgba(89, 201, 196, 1.000) 100.000%)",
    "linear-gradient(225deg, rgba(187, 197, 184, 1.000) 0.000%, rgba(164, 146, 180, 1.000) 25.000%, rgba(135, 101, 166, 1.000) 50.000%, rgba(103, 80, 145, 1.000) 75.000%, rgba(75, 91, 116, 1.000) 100.000%)",
    "linear-gradient(45deg, rgba(152, 158, 203, 1.000) 0.000%, rgba(140, 164, 198, 1.000) 16.667%, rgba(146, 169, 190, 1.000) 33.333%, rgba(167, 172, 180, 1.000) 50.000%, rgba(196, 175, 168, 1.000) 66.667%, rgba(223, 175, 157, 1.000) 83.333%, rgba(238, 174, 147, 1.000) 100.000%)",
    "linear-gradient(45deg, rgba(0, 64, 105, 1.000) 0.000%, rgba(0, 93, 111, 1.000) 8.333%, rgba(0, 122, 119, 1.000) 16.667%, rgba(0, 151, 130, 1.000) 25.000%, rgba(0, 177, 142, 1.000) 33.333%, rgba(3, 201, 156, 1.000) 41.667%, rgba(5, 220, 172, 1.000) 50.000%, rgba(8, 235, 189, 1.000) 58.333%, rgba(11, 245, 206, 1.000) 66.667%, rgba(15, 248, 224, 1.000) 75.000%, rgba(18, 246, 241, 1.000) 83.333%, rgba(22, 238, 255, 1.000) 91.667%, rgba(25, 224, 255, 1.000) 100.000%)",
    "linear-gradient(210deg, rgba(129, 187, 184, 1.000) 0.000%, rgba(141, 181, 184, 1.000) 7.143%, rgba(153, 175, 183, 1.000) 14.286%, rgba(165, 168, 181, 1.000) 21.429%, rgba(178, 161, 179, 1.000) 28.571%, rgba(189, 152, 175, 1.000) 35.714%, rgba(200, 144, 171, 1.000) 42.857%, rgba(209, 135, 166, 1.000) 50.000%, rgba(217, 126, 161, 1.000) 57.143%, rgba(223, 117, 155, 1.000) 64.286%, rgba(226, 108, 148, 1.000) 71.429%, rgba(228, 99, 141, 1.000) 78.571%, rgba(227, 90, 133, 1.000) 85.714%, rgba(223, 83, 125, 1.000) 92.857%, rgba(218, 75, 116, 1.000) 100.000%)",
]

interface Props {
    className?: string
}

export default async function HomeInterestTopic({ className }: Props) {
    const topicData = await sendRequest<IResponse<IPaginate<ITopic>>>({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/topics`,
        method: "GET",
        queryParams: {
            page: 0,
            size: 100000, // lấy hết
        },
    }).then((res) => res.data?.content)

    if (!topicData) {
        return `Lỗi fetch data tại: "/src/components/layout/home/home-interest-topic.tsx".`
    }

    return (
        <div className={cn("px-10", className)}>
            <h2 className="text-2xl font-bold">Bạn đang quan tâm gì?</h2>
            <div className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3.5">
                {topicData.slice(0, 6).map((topic, index) => (
                    <div
                        className="flex h-35 flex-col justify-end rounded-2xl px-5 pb-5 transition-transform duration-500 hover:-translate-y-2 hover:scale-[1.03]"
                        key={topic.id}
                        style={{
                            background: gradientList[index],
                        }}
                    >
                        <span className="cursor-default text-2xl font-bold">
                            {topic.name}
                        </span>
                        <Link
                            href={`/discover?topicIds=${topic.id}`}
                            className="mt-2 flex items-center"
                        >
                            <span>Xem chủ đề</span>
                            <ChevronRight size={15} />
                        </Link>
                    </div>
                ))}
                <div className="flex rounded-2xl bg-[rgb(46,50,69)] transition-transform duration-500 hover:-translate-y-2 hover:scale-[1.03]">
                    <Link
                        href={"topic"}
                        className="m-auto py-5 text-center text-xl font-bold"
                    >{`+${topicData.length - 6} chủ đề`}</Link>
                </div>
            </div>
        </div>
    )
}
