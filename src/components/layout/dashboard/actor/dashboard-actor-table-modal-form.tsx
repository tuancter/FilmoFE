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
import { countries, gnrAvatarURL, sleep } from "@/utils/utils"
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
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"

import { Calendar } from "@/components/ui/calendar"
import { Label } from "@/components/ui/label"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { useSession } from "next-auth/react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import ActorUpdateAvatarForm from "./actor-update-avatar-form"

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
    className?: string
    actorData: IActor
    setIsModalOpen: Dispatch<SetStateAction<boolean>>
}

export default function DashboardActorTableModalForm({
    className,
    actorData,
    setIsModalOpen,
}: Props) {
    const [isLoading, setIsLoading] = useState(false)
    const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)
    const [isChangeAvatarModalOpen, setIsChangeAvatarModalOpen] =
        useState(false)
    const [birthday, setBirthday] = useState<Date | undefined>(
        actorData.birthday ? new Date(actorData.birthday) : undefined
    )
    const { data: session } = useSession()
    const user = session?.user

    if (!session || !user || user.role !== "ADMIN") {
        return "Nếu thấy dòng này -> bug logic"
    }

    // 1. Define your form.
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: actorData.name,
            bio: actorData.bio || "",
            nationality: actorData.nationality,
            sex: actorData.sex,
        },
    })

    // 2. Define a submit handler.
    async function onSubmit(values: z.infer<typeof formSchema>) {
        // Do something with the form values.
        // ✅ This will be type-safe and validated.
        // console.log(values)

        const formattedBirthday = birthday
            ? `${birthday?.getFullYear()}-${birthday.getMonth() + 1}-${birthday.getDate()}`
            : null

        setIsLoading(true)
        // debugger
        const res = await sendRequest<IResponse<IActor>>({
            url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/actors/${actorData.id}`,
            method: "PUT",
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

        if (res.success) {
            setIsLoading(false)
            setIsModalOpen(false)
            await sleep(200) // tránh flick modal
            revalidateActorsTag()
            toast.success(res.message)
        } else {
            setIsLoading(false)
            toast.error(res.message)
        }
    }

    return (
        <div className={cn(className)}>
            <Dialog
                open={isChangeAvatarModalOpen}
                onOpenChange={() => setIsChangeAvatarModalOpen((c) => !c)}
            >
                <DialogTrigger asChild>
                    <Avatar className="mx-auto size-20 border-2 border-solid border-neutral-800 hover:brightness-90">
                        {actorData?.avatarURL && (
                            <AvatarImage
                                src={gnrAvatarURL(actorData?.avatarURL)}
                            />
                        )}
                        <AvatarFallback className="cursor-default bg-neutral-50/20 text-2xl">
                            {actorData?.name.at(0)?.toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                </DialogTrigger>
                <DialogContent className="border-none sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Sửa avatar</DialogTitle>
                        <DialogDescription>
                            Cập nhật avatar diễn viên
                        </DialogDescription>
                        <ActorUpdateAvatarForm
                            className="mt-3"
                            actorData={actorData}
                            setIsChangeAvatarModalOpen={
                                setIsChangeAvatarModalOpen
                            }
                            setIsModalOpen={setIsModalOpen}
                        />
                    </DialogHeader>
                </DialogContent>
            </Dialog>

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
                                                data-invalid={
                                                    fieldState.invalid
                                                }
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
                                        <FieldError
                                            errors={[fieldState.error]}
                                        />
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
                        <Button type="submit" disabled={isLoading} className="">
                            {isLoading && (
                                <LoaderCircle className="animate-spin" />
                            )}
                            Cập nhật
                        </Button>
                    </div>
                </form>
            </Form>
        </div>
    )
}
