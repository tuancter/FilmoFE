"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"

import { toast } from "sonner"
import { Dispatch, SetStateAction, useMemo, useState } from "react"
import { ChevronDownIcon, LoaderCircle } from "lucide-react"
import { sendRequest } from "@/utils/fetch.wrapper"
import { countries, formatDate, sleep } from "@/utils/utils"
import { revalidateFilmsTag } from "@/app/server_function/action"
import {
    Field,
    FieldContent,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { Switch } from "@/components/ui/switch"
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
    InputGroupText,
} from "@/components/ui/input-group"
import { cn } from "@/lib/utils"
import DashboardFilmActorSelect from "./dashboard-film-actor-select"
import DashboardFilmTopicSelect from "./dashboard-film-topic-select"
import { useSession } from "next-auth/react"
import { Badge } from "@/components/ui/badge"
import { useStore } from "@/lib/zustand.store"
import { MagneticButton } from "@/components/ui/shadcn-io/magnetic-button"
import Image from "next/image"
import { GoogleGenAI } from "@google/genai"

const ageRestrictionList = ["ALL", "AGE13", "AGE16", "AGE18"]

const formSchema = z.object({
    title: z
        .string()
        .min(1, {
            message: "Tiêu đề chính không được để trống !",
        })
        .max(50, {
            message: "Tiêu đề chính cần ngắn gọn hơn !",
        }),
    originalTitle: z
        .string()
        .min(1, {
            message: "Tiêu đề gốc không được để trống !",
        })
        .max(50, {
            message: "Tiêu đề gốc cần ngắn gọn hơn !",
        }),
    englishTitle: z
        .string()
        .min(1, {
            message: "Tiêu đề tiếng Anh không được để trống !",
        })
        .max(50, {
            message: "Tiêu đề tiếng Anh cần ngắn gọn hơn !",
        }),
    author: z
        .string()
        .min(1, {
            message: "Tác giả không được để trống !",
        })
        .max(50, {
            message: "Tác giả cần ngắn gọn hơn !",
        }),
    description: z
        .string()
        .min(250, {
            message: "Mô tả cần đảm bảo chi tiết !",
        })
        .max(2000, {
            message: "Mô tả cần ngắn gọn hơn !",
        }),
    country: z.string().min(1, {
        message: "Quốc gia không được để trống !",
    }),
    vip: z.boolean(),
    imdbRating: z.coerce
        .number<number>()
        .min(1, "Vui lòng nhập điểm imdb hợp lệ.")
        .max(10, "Vui lòng nhập điểm imdb hợp lệ."),
    ageRestriction: z.string().min(1, {
        message: "Nhãn tuổi không được để trống !",
    }),
})

interface Props {
    className?: string
    setIsModalOpen: Dispatch<SetStateAction<boolean>>
    setAddedRows: Dispatch<SetStateAction<string[]>>
    setCurrentTab: Dispatch<SetStateAction<string>>
}

export default function DashboardFilmTableAddForm({
    className,
    setIsModalOpen,
    setAddedRows,
    setCurrentTab,
}: Props) {
    const { data: session } = useSession()
    const store = useStore()
    const [isLoading, setIsLoading] = useState(false)
    const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)
    const [releaseDate, setReleaseDate] = useState<Date | undefined>()
    const [topicIds, setTopicIds] = useState<string[]>([])
    const [actorIds, setActorIds] = useState<string[]>([])
    const ai = useMemo(
        () =>
            new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY }),
        []
    )
    const [isGenerating, setIsGenerating] = useState(false)

    // 1. Define your form.
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: "",
            originalTitle: "",
            englishTitle: "",
            author: "",
            description: "",
            country: "",
            vip: false,
            imdbRating: 1,
            ageRestriction: "",
        },
    })

    // 2. Define a submit handler.
    async function onSubmit(values: z.infer<typeof formSchema>) {
        // Do something with the form values.
        // ✅ This will be type-safe and validated.
        // console.log(values)

        if (topicIds.length < 3) {
            toast.warning(
                "Vui lòng chọn ít nhất 3 chủ đề để đảm bảo hệ thống đề xuất hoạt động hiệu quả !"
            )
            return
        }

        if (actorIds.length < 1) {
            toast.warning("Vui lòng chọn ít nhất 1 diễn viên tham gia !")
            return
        }

        if (!releaseDate) {
            toast.warning(
                "Vui lòng chọn ngày ra mắt để đảm bảo đầy đủ thông tin chi tiết !"
            )
            return
        }

        setIsLoading(true)
        // debugger

        const res = await sendRequest<IResponse<IFilm>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/films`,
            method: "POST",
            headers: {
                Authorization: `Bearer ${session!.accessToken}`,
            },
            body: {
                ...values,
                releaseDate: formatDate(releaseDate),
                topicIds,
                actorIds,
            },
        })

        if (res.success && res.data) {
            setIsLoading(false)
            // setIsModalOpen(false)
            // await sleep(100) // tránh flick modal
            revalidateFilmsTag()
            setAddedRows([res.data.slug])
            // toast.success(res.message)
            store.setFilmSlug(res.data.slug)
            setCurrentTab("upload")
        } else {
            setIsLoading(false)
            toast.error(res.message)
        }
    }

    const handleGenerateWidthAI = async () => {
        setIsGenerating(true)
        const templateObject = {
            title: "Film Title",
            originalTitle: "Original Title",
            englishTitle: "English Title",
            author: "Author",
            description: "Description",
            country: "VN",
            releaseDate: "2025-01-01",
            imdbRating: 8.5,
            ageRestriction: "AGE16",
        }
        const prompt = `Dựa vào đối tượng mẫu này ${JSON.stringify(templateObject)}, lấy thông tin phim từ internet phản hồi giúp mình đối tượng phim tương tự với tiêu đề title: ${form.watch("title")}. Trong đó: originalTitle, englishTitle, author nhỏ hơn 50 ký tự, description từ 250 đến 500 ký tự, description và title tiếng Việt, country là mã quốc gia theo chuẩn // ISO 3166-1 alpha-2, releaseDate có định dạng yyyy-mm-dd, imdbRating là số nguyên có 1 chữ số phần thập phân từ 1 đến 10, ageRestriction thuộc tập [ALL, AGE13, AGE16, AGE18]. Nếu không thấy phim dựa trên tiêu đề ${form.watch("title")} trả về chỉ 1 chữ null, nếu có kết quả chỉ trả về nguyên đối tượng theo cấu trúc định sẵn, không trả thêm ký tự thừa, không chứa markdown, không chứa ký tự đặc biệt để parse JSON `

        try {
            const response = await ai.models.generateContent({
                model:
                    process.env.NEXT_PUBLIC_GEMINI_MODEL || "gemini-2.5-flash",
                contents: prompt,
            })
            // console.log(response.text)

            if (!response.text) {
                throw "Không có kết quả"
            }

            if (response.text === "null") {
                throw `Không tìm thấy phim với tiêu đề ${form.watch("title")}`
            }

            const resultObj: typeof templateObject = JSON.parse(response.text)
            form.setValue("title", resultObj.title)
            form.setValue("originalTitle", resultObj.originalTitle)
            form.setValue("englishTitle", resultObj.englishTitle)
            form.setValue("author", resultObj.author)
            form.setValue("description", resultObj.description)
            form.setValue("country", resultObj.country)
            form.setValue("imdbRating", resultObj.imdbRating)
            form.setValue("ageRestriction", resultObj.ageRestriction)
            setReleaseDate(new Date(resultObj.releaseDate))

            toast.info(
                "Đã sinh nội dung tự động, vui lòng double-check để đảm bảo thông tin trùng khớp !"
            )
        } catch (error) {
            if (error === "Không có kết quả") {
                toast.error("Không có kết quả")
            } else if (
                error ===
                `Không tìm thấy phim với tiêu đề ${form.watch("title")}`
            ) {
                toast.warning(
                    `Không tìm thấy phim với tiêu đề ${form.watch("title")}`
                )
            } else {
                toast.error("Hệ thống đang bận, vui lòng thử lại sau !")
            }
        } finally {
            setIsGenerating(false)
        }
    }

    return (
        <div className={cn(className)}>
            <Form {...form}>
                <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="flex gap-5 *:space-y-8"
                >
                    <div className="flex-1">
                        <FormField
                            control={form.control}
                            name="title"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tiêu đề chính</FormLabel>
                                    <FormControl>
                                        <Input autoComplete="" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* làm tý AI */}
                        {form.watch("title") && (
                            <MagneticButton
                                type="button"
                                disabled={isGenerating}
                                className="w-[185.41px] transition-[scale,opacity] duration-600 disabled:pointer-events-none disabled:opacity-80 starting:scale-75 starting:opacity-50"
                                onClick={handleGenerateWidthAI}
                            >
                                <div
                                    className={cn(
                                        "relative size-5",
                                        isGenerating && "size-3 animate-ping"
                                    )}
                                >
                                    <Image
                                        src={"/logo/Google-gemini-icon.svg"}
                                        alt="gemini icon"
                                        fill
                                    />
                                </div>
                                {!isGenerating
                                    ? "Tạo thông tin với AI"
                                    : "Đang suy nghĩ"}
                            </MagneticButton>
                        )}

                        <FormField
                            control={form.control}
                            name="originalTitle"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tiêu đề gốc</FormLabel>
                                    <FormControl>
                                        <Input autoComplete="" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="englishTitle"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tiêu đề Anh ngữ</FormLabel>
                                    <FormControl>
                                        <Input autoComplete="" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="author"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tác giả</FormLabel>
                                    <FormControl>
                                        <Input autoComplete="" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FieldGroup>
                            <Controller
                                name="description"
                                control={form.control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel
                                            htmlFor="form-rhf-textarea-about"
                                            className="text-[13px]"
                                        >
                                            Mô tả
                                        </FieldLabel>
                                        <Textarea
                                            {...field}
                                            id="form-rhf-textarea-about"
                                            aria-invalid={fieldState.invalid}
                                            placeholder="Mô tả phim..."
                                            className="min-h-[120px] border-neutral-800/20"
                                        />
                                        {fieldState.invalid && (
                                            <FieldError
                                                errors={[fieldState.error]}
                                            />
                                        )}
                                    </Field>
                                )}
                            />
                        </FieldGroup>
                        <FieldGroup>
                            <Controller
                                name="country"
                                control={form.control}
                                render={({ field, fieldState }) => (
                                    <Field
                                        orientation="responsive"
                                        data-invalid={fieldState.invalid}
                                    >
                                        <FieldContent>
                                            <FieldLabel htmlFor="form-rhf-select-language">
                                                Quốc gia
                                            </FieldLabel>
                                            <FieldDescription className="sr-only">
                                                For best results, select the
                                                language you speak.
                                            </FieldDescription>
                                            {fieldState.invalid && (
                                                <FieldError
                                                    errors={[fieldState.error]}
                                                />
                                            )}
                                        </FieldContent>
                                        <Select
                                            name={field.name}
                                            value={field.value}
                                            onValueChange={field.onChange}
                                        >
                                            <SelectTrigger
                                                id="form-rhf-select-language"
                                                aria-invalid={
                                                    fieldState.invalid
                                                }
                                                className="min-w-[120px]"
                                            >
                                                <SelectValue placeholder="Lựa chọn" />
                                            </SelectTrigger>
                                            <SelectContent
                                                position="item-aligned"
                                                className="bg-white text-neutral-800"
                                            >
                                                {countries.map((country) => (
                                                    <SelectItem
                                                        key={country.countryId}
                                                        value={
                                                            country.alphaCode
                                                        }
                                                    >
                                                        {country.vietName}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </Field>
                                )}
                            />
                        </FieldGroup>
                        <FieldGroup>
                            <Controller
                                name="ageRestriction"
                                control={form.control}
                                render={({ field, fieldState }) => (
                                    <Field
                                        orientation="responsive"
                                        data-invalid={fieldState.invalid}
                                    >
                                        <FieldContent>
                                            <FieldLabel htmlFor="form-rhf-select-language">
                                                Nhãn tuổi
                                            </FieldLabel>
                                            <FieldDescription className="sr-only">
                                                For best results, select the
                                                language you speak.
                                            </FieldDescription>
                                            {fieldState.invalid && (
                                                <FieldError
                                                    errors={[fieldState.error]}
                                                />
                                            )}
                                        </FieldContent>
                                        <Select
                                            name={field.name}
                                            value={field.value}
                                            onValueChange={field.onChange}
                                        >
                                            <SelectTrigger
                                                id="form-rhf-select-language"
                                                aria-invalid={
                                                    fieldState.invalid
                                                }
                                                className="min-w-[120px]"
                                            >
                                                <SelectValue placeholder="Lựa chọn" />
                                            </SelectTrigger>
                                            <SelectContent
                                                position="item-aligned"
                                                className="bg-white text-neutral-800"
                                            >
                                                {ageRestrictionList.map(
                                                    (ageRestriction) => (
                                                        <SelectItem
                                                            key={ageRestriction}
                                                            value={
                                                                ageRestriction
                                                            }
                                                        >
                                                            {ageRestriction}
                                                        </SelectItem>
                                                    )
                                                )}
                                            </SelectContent>
                                        </Select>
                                    </Field>
                                )}
                            />
                        </FieldGroup>
                    </div>
                    <div className="flex-1">
                        <FormField
                            control={form.control}
                            name="imdbRating"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Điểm Imdb</FormLabel>
                                    <FormControl>
                                        <InputGroup>
                                            <InputGroupInput
                                                type="number"
                                                step={0.1}
                                                autoComplete=""
                                                {...field}
                                            />
                                            <InputGroupAddon align="inline-end">
                                                <InputGroupText>
                                                    / 10
                                                </InputGroupText>
                                            </InputGroupAddon>
                                        </InputGroup>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <DashboardFilmTopicSelect setTopicIds={setTopicIds} />
                        <DashboardFilmActorSelect setActorIds={setActorIds} />
                        <div className="flex flex-col gap-3">
                            <Label htmlFor="date" className="px-1">
                                Ngày ra mắt
                            </Label>
                            <Popover
                                open={isDatePickerOpen}
                                onOpenChange={setIsDatePickerOpen}
                            >
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        id="date"
                                        className="w-48 justify-between font-normal"
                                    >
                                        {releaseDate
                                            ? releaseDate.toLocaleDateString(
                                                  "vi"
                                              )
                                            : "Chọn ngày ra mắt"}
                                        <ChevronDownIcon />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent
                                    className="w-auto overflow-hidden bg-white p-0 text-neutral-800"
                                    align="start"
                                >
                                    <Calendar
                                        mode="single"
                                        selected={releaseDate}
                                        captionLayout="dropdown"
                                        onSelect={(date) => {
                                            setReleaseDate(date)
                                            setIsDatePickerOpen(false)
                                        }}
                                    />
                                </PopoverContent>
                            </Popover>
                        </div>
                        <Controller
                            name="vip"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field
                                    orientation="horizontal"
                                    data-invalid={fieldState.invalid}
                                >
                                    <FieldContent>
                                        <FieldLabel htmlFor="form-rhf-switch-twoFactor">
                                            Đánh dấu phim là nội dung trả phí
                                        </FieldLabel>
                                        <FieldDescription>
                                            Nếu bật tùy chọn này, chỉ người dùng
                                            đăng ký gói mới có thể xem phim
                                        </FieldDescription>
                                        {fieldState.invalid && (
                                            <FieldError
                                                errors={[fieldState.error]}
                                            />
                                        )}
                                    </FieldContent>
                                    <Switch
                                        id="form-rhf-switch-twoFactor"
                                        name={field.name}
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                        aria-invalid={fieldState.invalid}
                                    />
                                </Field>
                            )}
                        />
                        <Field orientation="horizontal">
                            <FieldContent>
                                <FieldLabel htmlFor="form-rhf-switch-twoFactor">
                                    Tạo tùy chọn nhiều độ phân giải{" "}
                                    <Badge variant="secondary">Beta</Badge>
                                </FieldLabel>
                                <FieldDescription>
                                    Nếu bật tùy chọn này, hệ thống sẽ tự động
                                    sinh phim với nhiều chất lượng tùy chọn (
                                    trong nền ), giúp tăng cường trải nghiệm xem
                                    phim của người dùng ( có thể làm tăng mức sử
                                    dụng server )
                                </FieldDescription>
                            </FieldContent>
                            <Switch id="form-rhf-switch-twoFactor" />
                        </Field>
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="mt-3 w-full"
                        >
                            {isLoading && (
                                <LoaderCircle className="animate-spin" />
                            )}
                            Xác nhận tạo phim
                        </Button>
                    </div>
                </form>
            </Form>
        </div>
    )
}
