"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import SearchFilmFilter from "./search-film-filter"
import SearchFilmView from "./search-film-view"
import SearchActorView from "./search-actor-view"

interface Props {
    topicsData: ITopic[]
}

export default function SearchClientWrapper({ topicsData }: Props) {
    const [isLoading, setIsLoading] = useState(true)

    return (
        <>
            <Tabs defaultValue="film" className="mt-6">
                <TabsList className="h-auto gap-3 bg-transparent *:w-[100px] *:rounded-full *:bg-bg-2 *:py-2 *:font-normal *:text-neutral-50/80 *:data-[state=active]:text-primary-button-text">
                    <TabsTrigger value="film">Phim</TabsTrigger>
                    <TabsTrigger value="actor">Diễn viên</TabsTrigger>
                </TabsList>
                <TabsContent
                    value="film"
                    className="transition-opacity duration-400 starting:opacity-0"
                >
                    <SearchFilmFilter
                        className="mt-5"
                        topicsData={topicsData}
                        setIsLoading={setIsLoading}
                    />
                    <SearchFilmView
                        className="mt-5"
                        isLoading={isLoading}
                        setIsLoading={setIsLoading}
                    />
                </TabsContent>
                <TabsContent
                    value="actor"
                    className="transition-opacity duration-400 starting:opacity-0"
                >
                    <SearchActorView
                        className="mt-10"
                        isLoading={isLoading}
                        setIsLoading={setIsLoading}
                    />
                </TabsContent>
            </Tabs>
        </>
    )
}
