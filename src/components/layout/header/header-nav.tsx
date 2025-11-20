"use client"

import Link from "next/link"
import { cn } from "@/lib/utils"
import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
    navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"
import { countries } from "@/utils/utils"

interface Props {
    className?: string
    topicsData: ITopic[]
}

export default function HeaderNav({ className, topicsData }: Props) {
    return (
        <NavigationMenu
            className={cn(className, "text-neutral-50/90")}
            viewport={false}
        >
            <NavigationMenuList className="gap-6">
                <NavigationMenuItem>
                    <NavigationMenuLink
                        asChild
                        className={cn(
                            navigationMenuTriggerStyle(),
                            "bg-transparent hover:bg-transparent hover:text-neutral-50 focus:bg-transparent focus:text-neutral-50"
                        )}
                    >
                        <Link href="/discover">Khám phá</Link>
                    </NavigationMenuLink>
                </NavigationMenuItem>
                <NavigationMenuItem>
                    <NavigationMenuTrigger className="bg-transparent hover:bg-transparent hover:text-neutral-50 focus:bg-transparent focus:text-neutral-50 data-[state=open]:bg-transparent data-[state=open]:text-neutral-50 data-[state=open]:hover:bg-transparent data-[state=open]:focus:bg-transparent">
                        Thể loại
                    </NavigationMenuTrigger>
                    <NavigationMenuContent className="border-none bg-[rgba(15,17,26,.95)]! text-base-color!">
                        <ul className="grid w-[400px] grid-cols-3 gap-2">
                            {topicsData.map((topic) => (
                                <li key={topic.id}>
                                    <NavigationMenuLink
                                        asChild
                                        className="hover:bg-neutral-50/10 hover:text-primary-color"
                                    >
                                        <Link
                                            href={`/discover?topicIds=${topic.id}`}
                                        >
                                            {topic.name}
                                        </Link>
                                    </NavigationMenuLink>
                                </li>
                            ))}
                        </ul>
                    </NavigationMenuContent>
                </NavigationMenuItem>
                <NavigationMenuItem>
                    <NavigationMenuTrigger className="bg-transparent hover:bg-transparent hover:text-neutral-50 focus:bg-transparent focus:text-neutral-50 data-[state=open]:bg-transparent data-[state=open]:text-neutral-50 data-[state=open]:hover:bg-transparent data-[state=open]:focus:bg-transparent">
                        Quốc gia
                    </NavigationMenuTrigger>
                    <NavigationMenuContent className="border-none bg-[rgba(15,17,26,.95)]! text-base-color!">
                        <ul className="grid w-[300px] grid-cols-3 gap-2">
                            {countries.slice(0, 15).map((country) => (
                                <li key={country.countryId}>
                                    <NavigationMenuLink
                                        asChild
                                        className="hover:bg-neutral-50/10 hover:text-primary-color"
                                    >
                                        <Link
                                            href={`/discover?countries=${country.alphaCode}`}
                                        >
                                            {country.vietName}
                                        </Link>
                                    </NavigationMenuLink>
                                </li>
                            ))}
                        </ul>
                    </NavigationMenuContent>
                </NavigationMenuItem>
                <NavigationMenuItem>
                    <NavigationMenuLink
                        asChild
                        className={cn(
                            navigationMenuTriggerStyle(),
                            "bg-transparent hover:bg-transparent hover:text-neutral-50 focus:bg-transparent focus:text-neutral-50"
                        )}
                    >
                        <Link href="/actor">Diễn viên</Link>
                    </NavigationMenuLink>
                </NavigationMenuItem>
            </NavigationMenuList>
        </NavigationMenu>
    )
}
