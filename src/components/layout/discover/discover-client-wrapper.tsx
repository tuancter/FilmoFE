"use client"

import { useState } from "react"
import DiscoverFilter from "./discover-filter"
import DiscoverView from "./discover-view"

interface Props {
    topicsData: ITopic[]
}

export default function DiscoverClientWrapper({ topicsData }: Props) {
    const [isLoading, setIsLoading] = useState(true)

    return (
        <>
            <DiscoverFilter
                className="mt-5"
                topicsData={topicsData}
                setIsLoading={setIsLoading}
            />
            <DiscoverView
                className="mt-5"
                isLoading={isLoading}
                setIsLoading={setIsLoading}
            />
        </>
    )
}
