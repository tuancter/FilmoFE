"use client"

import { cn } from "@/lib/utils"
import { countries, gnrAgeRestriction } from "@/utils/utils"
import { Funnel, MoveRight, SearchIcon } from "lucide-react"
import {
    Dispatch,
    FormEventHandler,
    SetStateAction,
    useRef,
    useState,
} from "react"

import {
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupInput,
    InputGroupText,
    InputGroupTextarea,
} from "@/components/ui/input-group"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { useRouter, useSearchParams } from "next/navigation"

const ageRestrictionList = ["AGE13", "AGE16", "AGE18"]
const yearList = Array.from({ length: 10 }).map(
    (_, index) => new Date().getFullYear() - index + ""
)
const sortList = [
    { name: "Mới nhất", param: "releaseDate" },
    { name: "Mới cập nhật", param: "updatedAt" },
    { name: "Điểm IMDb", param: "imdbRating" },
    { name: "Lượt xem", param: "viewCount" },
]

interface Props {
    className?: string
    topicsData: ITopic[]
    setIsLoading: Dispatch<SetStateAction<boolean>>
}

export default function SearchFilmFilter({
    className,
    topicsData,
    setIsLoading,
}: Props) {
    const router = useRouter()
    const searchParams = useSearchParams()

    // đoạn init này hơi cồng kềnh, nếu rảnh tối ưu hóa sau
    const initCountriesGet = searchParams.get("countries")
    const initAgeRestriction = searchParams.get("ageRestriction") || ""
    const initTopicsGet = searchParams.get("topicIds")
    const initYearsGet = searchParams.get("years")
    const initSort = searchParams.get("sortBy") || "releaseDate"

    const searchKeyword = searchParams.get("keyword") || ""

    const initCountries = initCountriesGet ? initCountriesGet.split(",") : []
    const initTopics = initTopicsGet ? initTopicsGet.split(",") : []
    const initYears = initYearsGet ? initYearsGet.split(",") : []

    const [isOpenFilter, setIsOpenFilter] = useState(false)
    const [selectedCountries, setSelectedCountries] =
        useState<string[]>(initCountries)
    const [selectedAgeRestriction, setSelectedAgeRestriction] =
        useState(initAgeRestriction)
    const [selectedTopics, setSelectedTopics] = useState<string[]>(initTopics)
    const [selectedYears, setSelectedYears] = useState<string[]>(initYears)
    const [selectedSort, setSelectedSort] = useState(initSort)

    // Hàm này quá chí mạng, quá iq
    const handleSelectedList = (
        currentList: string[],
        setCb: Dispatch<SetStateAction<string[]>>,
        data: string
    ) => {
        const newList = currentList.filter((item) => item !== data)

        if (currentList.includes(data)) {
            setCb(newList)
        } else {
            newList.push(data)
            setCb(newList)
        }
    }

    const handleSelectAll = (setCb: Dispatch<SetStateAction<string[]>>) => {
        setCb([])
    }

    const handleSubmitYear: FormEventHandler<HTMLFormElement> = (e) => {
        e.preventDefault()

        // lấy qua ref cũng được nma màu mè tý cho nhớ kiến thức
        const formElement = e.target as HTMLFormElement
        const inputElement = formElement.querySelector("input")
        const currentValue = inputElement!.value.trim()

        if (currentValue === "") {
            setSelectedYears([])
            return
        }

        // validate
        if (
            +currentValue > new Date().getFullYear() ||
            +currentValue < 0 ||
            isNaN(+currentValue)
        ) {
            toast.warning("Vui lòng nhập năm hợp lệ")
            return
        }
        setSelectedYears([currentValue])
    }

    const handSubmitFilter = () => {
        if (
            `countries=${selectedCountries.join()}&ageRestriction=${selectedAgeRestriction}&topicIds=${selectedTopics.join()}&years=${selectedYears.join()}&sortBy=${selectedSort}` ===
            searchParams.toString().replaceAll("%2C", ",")
        ) {
            return
        }
        setIsLoading(true)
        router.push(
            `/search?keyword=${searchKeyword}&countries=${selectedCountries.join()}&ageRestriction=${selectedAgeRestriction}&topicIds=${selectedTopics.join()}&years=${selectedYears.join()}&sortBy=${selectedSort}`,
            { scroll: false }
        )
    }

    return (
        <div className={cn(className)}>
            <div
                className="relative z-10 inline-flex cursor-pointer items-center gap-2 bg-(--bg-color) p-2"
                onClick={() => setIsOpenFilter((c) => !c)}
            >
                <Funnel
                    size={18}
                    className={cn(isOpenFilter && "text-primary-color")}
                    {...(isOpenFilter ? { fill: "#ffd875" } : {})}
                />
                <span className="text-base font-bold">Bộ lọc</span>
            </div>
            {isOpenFilter && (
                <div className="relative -top-5 rounded-2xl border border-solid border-base-color/30 py-6 transition-opacity duration-400 starting:opacity-0">
                    {/* Quốc gia */}
                    <div className="flex gap-10 border-b border-dashed border-base-color/20 py-3.5">
                        <div className="flex-1 py-1.5 text-right font-semibold">
                            Quốc gia:
                        </div>
                        <div className="flex flex-10 gap-2">
                            <div
                                className={cn(
                                    "cursor-pointer rounded-sm px-3 py-1.5 transition-colors duration-300",
                                    selectedCountries.length === 0 &&
                                        "text-primary-color outline outline-primary-color/50 outline-solid"
                                )}
                                onClick={() =>
                                    handleSelectAll(setSelectedCountries)
                                }
                            >
                                Tất cả
                            </div>
                            {countries.slice(0, 10).map((country) => (
                                <div
                                    key={country.countryId}
                                    className={cn(
                                        "cursor-pointer rounded-sm px-3 py-1.5 transition-colors duration-300",
                                        selectedCountries.includes(
                                            country.alphaCode
                                        ) &&
                                            "text-primary-color outline outline-primary-color/50 outline-solid"
                                    )}
                                    onClick={() =>
                                        handleSelectedList(
                                            selectedCountries,
                                            setSelectedCountries,
                                            country.alphaCode
                                        )
                                    }
                                >
                                    {country.vietName}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Xếp hạng */}
                    <div className="flex gap-10 border-b border-dashed border-base-color/20 py-3.5">
                        <div className="flex-1 py-1.5 text-right font-semibold">
                            Xếp hạng:
                        </div>
                        <div className="flex flex-10 gap-2">
                            <div
                                className={cn(
                                    "cursor-pointer rounded-sm px-3 py-1.5 transition-colors duration-300",
                                    selectedAgeRestriction.length === 0 &&
                                        "text-primary-color outline outline-primary-color/50 outline-solid"
                                )}
                                onClick={() =>
                                    handleSelectAll(() =>
                                        setSelectedAgeRestriction("")
                                    )
                                }
                            >
                                Tất cả
                            </div>
                            {ageRestrictionList.map((ageRestriction, index) => (
                                <div
                                    key={ageRestriction}
                                    className={cn(
                                        "cursor-pointer rounded-sm px-3 py-1.5 transition-colors duration-300",
                                        selectedAgeRestriction.includes(
                                            ageRestriction
                                        ) &&
                                            "text-primary-color outline outline-primary-color/50 outline-solid"
                                    )}
                                    onClick={() =>
                                        setSelectedAgeRestriction(
                                            ageRestriction
                                        )
                                    }
                                >
                                    {gnrAgeRestriction(ageRestriction)}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Thể loại */}
                    <div className="flex gap-10 border-b border-dashed border-base-color/20 py-3.5">
                        <div className="flex-1 py-1.5 text-right font-semibold">
                            Thể loại:
                        </div>
                        <div className="flex flex-10 gap-2">
                            <div
                                className={cn(
                                    "cursor-pointer rounded-sm px-3 py-1.5 transition-colors duration-300",
                                    selectedTopics.length === 0 &&
                                        "text-primary-color outline outline-primary-color/50 outline-solid"
                                )}
                                onClick={() =>
                                    handleSelectAll(setSelectedTopics)
                                }
                            >
                                Tất cả
                            </div>
                            {topicsData.map((topic) => (
                                <div
                                    key={topic.id}
                                    className={cn(
                                        "cursor-pointer rounded-sm px-3 py-1.5 transition-colors duration-300",
                                        selectedTopics.includes(topic.id) &&
                                            "text-primary-color outline outline-primary-color/50 outline-solid"
                                    )}
                                    onClick={() =>
                                        handleSelectedList(
                                            selectedTopics,
                                            setSelectedTopics,
                                            topic.id
                                        )
                                    }
                                >
                                    {topic.name}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Năm sản xuất */}
                    <div className="flex gap-10 border-b border-dashed border-base-color/20 py-3.5">
                        <div className="flex-1 py-1.5 text-right font-semibold">
                            Năm sản xuất:
                        </div>
                        <div className="flex flex-10 gap-2">
                            <div
                                className={cn(
                                    "cursor-pointer rounded-sm px-3 py-1.5 transition-colors duration-300",
                                    selectedYears.length === 0 &&
                                        "text-primary-color outline outline-primary-color/50 outline-solid"
                                )}
                                onClick={() =>
                                    handleSelectAll(setSelectedYears)
                                }
                            >
                                Tất cả
                            </div>
                            {yearList.map((year, index) => (
                                <div
                                    key={index}
                                    className={cn(
                                        "cursor-pointer rounded-sm px-3 py-1.5 transition-colors duration-300",
                                        selectedYears.includes(year) &&
                                            "text-primary-color outline outline-primary-color/50 outline-solid"
                                    )}
                                    onClick={() =>
                                        handleSelectedList(
                                            selectedYears,
                                            setSelectedYears,
                                            year
                                        )
                                    }
                                >
                                    {year}
                                </div>
                            ))}
                            <form onSubmit={handleSubmitYear}>
                                <InputGroup className="max-w-30 border-none bg-bg-2/80 has-[[data-slot=input-group-control]:focus-visible]:ring-[1px]">
                                    <InputGroupInput placeholder="Nhập năm" />
                                    <InputGroupAddon>
                                        <SearchIcon />
                                    </InputGroupAddon>
                                </InputGroup>
                            </form>
                        </div>
                    </div>

                    {/* Sắp xếp */}
                    <div className="flex gap-10 border-b border-dashed border-base-color/20 py-3.5">
                        <div className="flex-1 py-1.5 text-right font-semibold">
                            Sắp xếp:
                        </div>
                        <div className="flex flex-10 gap-2">
                            {sortList.map((sort, index) => (
                                <div
                                    key={index}
                                    className={cn(
                                        "cursor-pointer rounded-sm px-3 py-1.5 transition-colors duration-300",
                                        selectedSort === sort.param &&
                                            "text-primary-color outline outline-primary-color/50 outline-solid"
                                    )}
                                    onClick={() => setSelectedSort(sort.param)}
                                >
                                    {sort.name}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex gap-10 pt-5">
                        <div className="flex-1 py-1.5 text-right font-semibold"></div>
                        <div className="flex flex-10 gap-2">
                            <Button
                                className="cursor-pointer rounded-full bg-primary-color p-5! text-primary-button-text hover:bg-primary-color-hover"
                                onClick={handSubmitFilter}
                            >
                                <span>Lọc kết quả</span>
                                <MoveRight />
                            </Button>
                            <Button
                                className="cursor-pointer rounded-full border border-solid border-neutral-50/50 bg-transparent p-5!"
                                onClick={() => setIsOpenFilter(false)}
                            >
                                Đóng
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
