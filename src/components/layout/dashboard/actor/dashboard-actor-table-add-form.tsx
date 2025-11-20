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
import { Dispatch, SetStateAction, useState } from "react"
import { LoaderCircle } from "lucide-react"
import { sendRequest } from "@/utils/fetch.wrapper"
import { countries, formatDate, sleep } from "@/utils/utils"
import { revalidateActorsTag } from "@/app/server_function/action"
import {
    Field,
    FieldContent,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldLegend,
    FieldSet,
    FieldTitle,
} from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectSeparator,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { ChevronDownIcon } from "lucide-react"

import { Calendar } from "@/components/ui/calendar"
import { Label } from "@/components/ui/label"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { useSession } from "next-auth/react"

const sexList = [
    {
        id: "MALE",
        title: "Nam",
    },
    {
        id: "FEMALE",
        title: "Nữ",
    },
    {
        id: "OTHER",
        title: "Khác",
    },
] as const

const formSchema = z.object({
    name: z.string().min(1, {
        message: "Tên diễn viên không được để trống !",
    }),
    bio: z.string(),
    nationality: z.string("Quốc tịch không được để trống !"),
    sex: z.string("Giới tính không được để trống !"),
})

interface Props {
    setIsModalOpen: Dispatch<SetStateAction<boolean>>
    setAddedRows: Dispatch<SetStateAction<string[]>>
}

export default function DashboardActorTableAddForm({
    setIsModalOpen,
    setAddedRows,
}: Props) {
    const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)
    const [birthday, setBirthday] = useState<Date | undefined>(undefined)
    const { data: session } = useSession()
    const user = session?.user

    if (!session || !user || user.role !== "ADMIN") {
        return "Nếu thấy dòng này -> bug logic"
    }

    // 1. Define your form.
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
            bio: "",
            nationality: undefined,
            sex: undefined,
        },
    })

    // 2. Define a submit handler.
    async function onSubmit(values: z.infer<typeof formSchema>) {
        // Do something with the form values.
        // ✅ This will be type-safe and validated.
        // console.log(values)

        // format hơi cưc với bựa, sau tìm đồ sau :v
        const formattedBirthday = formatDate(birthday)

        // debugger
        const res = await sendRequest<IResponse<IActor>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/actors`,
            method: "POST",
            headers: {
                Authorization: `Bearer ${session!.accessToken}`,
            },
            body: {
                name: values.name,
                bio: values.bio,
                birthday: formattedBirthday,
                nationality: values.nationality,
                sex: values.sex,
            },
        })

        if (res.success && res.data) {
            setIsModalOpen(false)
            await sleep(100) // tránh flick modal
            revalidateActorsTag()
            setAddedRows([res.data.id])
            toast.success("Thêm diễn viên thành công !")
        } else {
            toast.error(res.message)
        }
    }

    return (
        <Form {...form}>
            <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="mt-5 space-y-5"
            >
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Tên diễn viên</FormLabel>
                            <FormControl>
                                <Input autoComplete="name" {...field} />
                            </FormControl>
                            {/* <FormDescription>
                                        This is your public display name.
                                    </FormDescription> */}
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FieldGroup>
                    <Controller
                        name="bio"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="form-rhf-textarea-about">
                                    Bio
                                </FieldLabel>
                                <Textarea
                                    {...field}
                                    id="form-rhf-textarea-about"
                                    aria-invalid={fieldState.invalid}
                                    placeholder="Mô tả ngắn..."
                                    className="min-h-[120px] border-neutral-800/20"
                                />
                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </Field>
                        )}
                    />
                </FieldGroup>
                <FieldGroup>
                    <Controller
                        name="nationality"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field
                                orientation="responsive"
                                data-invalid={fieldState.invalid}
                            >
                                <FieldContent>
                                    <FieldLabel htmlFor="form-rhf-select-language">
                                        Quốc tịch
                                    </FieldLabel>
                                    <FieldDescription className="sr-only">
                                        For best results, select the language
                                        you speak.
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
                                        aria-invalid={fieldState.invalid}
                                        className="min-w-[120px]"
                                    >
                                        <SelectValue placeholder="Select" />
                                    </SelectTrigger>
                                    <SelectContent
                                        position="item-aligned"
                                        className="bg-white text-neutral-800"
                                    >
                                        {countries.map((country) => (
                                            <SelectItem
                                                key={country.countryId}
                                                value={country.alphaCode}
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
                <div className="flex flex-col gap-3">
                    <Label htmlFor="date" className="px-1">
                        Ngày sinh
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
                                {birthday
                                    ? birthday.toLocaleDateString("vi")
                                    : "Chọn ngày sinh"}
                                <ChevronDownIcon />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent
                            className="w-auto overflow-hidden bg-white p-0 text-neutral-800"
                            align="start"
                        >
                            <Calendar
                                mode="single"
                                selected={birthday}
                                captionLayout="dropdown"
                                onSelect={(date) => {
                                    setBirthday(date)
                                    setIsDatePickerOpen(false)
                                }}
                            />
                        </PopoverContent>
                    </Popover>
                </div>
                <FieldGroup>
                    <Controller
                        name="sex"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <FieldSet data-invalid={fieldState.invalid}>
                                <FieldLegend className="text-[14px]!">
                                    Giới tính
                                </FieldLegend>
                                <RadioGroup
                                    name={field.name}
                                    value={field.value}
                                    onValueChange={field.onChange}
                                    aria-invalid={fieldState.invalid}
                                    className="flex gap-5! *:w-auto"
                                >
                                    {sexList.map((sex) => (
                                        <Field
                                            key={sex.id}
                                            orientation="horizontal"
                                            data-invalid={fieldState.invalid}
                                        >
                                            <RadioGroupItem
                                                value={sex.id}
                                                id={`form-rhf-radiogroup-${sex.id}`}
                                                aria-invalid={
                                                    fieldState.invalid
                                                }
                                                className="bg-neutral-50/70 **:h-full **:w-full **:fill-neutral-800 **:text-neutral-800"
                                            />
                                            <FieldLabel
                                                htmlFor={`form-rhf-radiogroup-${sex.id}`}
                                                // className="font-normal"
                                            >
                                                <span className="text-[13px]">
                                                    {sex.title}
                                                </span>
                                            </FieldLabel>
                                        </Field>
                                    ))}
                                </RadioGroup>
                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </FieldSet>
                        )}
                    />
                </FieldGroup>
                <div className="ml-auto flex w-fit gap-4">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsModalOpen(false)}
                    >
                        Hủy
                    </Button>
                    <Button type="submit" className="">
                        Thêm diễn viên
                    </Button>
                </div>
            </form>
        </Form>
    )
}
