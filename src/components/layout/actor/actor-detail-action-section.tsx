"use client"

import FilmGridItem from "@/components/shared/film-grid-item"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useMemo } from "react"

interface Props {
    joinedFilms: IFilm[]
}

interface FilteredFilm {
    year: number
    list: IFilm[]
}

export default function ActorDetailActionSection({ joinedFilms }: Props) {
    const filteredFilms = useMemo(() => {
        const result: FilteredFilm[] = []

        joinedFilms.forEach((film) => {
            const releaseYear = new Date(film.releaseDate).getFullYear()

            const findItem = result.find((item) => item.year === releaseYear)

            if (findItem) {
                findItem.list.push(film)
            } else {
                const newItem = {
                    year: releaseYear,
                    list: [film],
                }
                result.push(newItem)
            }
        })
        console.log(result)
        return result
    }, [joinedFilms])

    return (
        <div className="relative h-full w-full">
            {!filteredFilms.length ? (
                <div className="flex h-full w-full">
                    <div className="m-auto text-xl font-semibold">
                        Diễn viên hiện tại chưa tham gia phim nào :(
                    </div>
                </div>
            ) : (
                <div>
                    <h2 className="text-2xl font-bold">Các phim đã tham gia</h2>
                    <div className="flex w-full flex-col gap-6">
                        <Tabs defaultValue="all">
                            <TabsList className="absolute top-0 right-0 border border-neutral-50 bg-transparent *:rounded-sm *:text-neutral-50 *:data-[state=active]:bg-background *:data-[state=active]:text-neutral-800">
                                <TabsTrigger value="all">Tất cả</TabsTrigger>
                                <TabsTrigger value="time">
                                    Thời gian
                                </TabsTrigger>
                            </TabsList>
                            <TabsContent value="all">
                                <div className="py-10 transition-opacity duration-400 starting:opacity-0">
                                    <div className="grid grid-cols-[repeat(auto-fill,minmax(185.2px,1fr))] justify-items-center gap-x-1 gap-y-8">
                                        {joinedFilms.map((film) => (
                                            <FilmGridItem
                                                key={film.id}
                                                className="h-[277.79px] w-[185.2px]"
                                                filmData={film}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </TabsContent>
                            <TabsContent value="time">
                                <div className="flex flex-col gap-15 py-10 transition-opacity duration-400 starting:opacity-0">
                                    {filteredFilms.map((item, index) => (
                                        <div className="flex" key={index}>
                                            <span className="relative inline-block h-16 w-10 origin-bottom-right -rotate-90 text-[40px] font-extrabold text-neutral-50/20 before:absolute before:-top-3.5 before:left-22.5 before:block before:h-[10px] before:w-[10px] before:rounded-full before:bg-primary-color">
                                                {item.year}
                                            </span>
                                            <div className="grid flex-1 grid-cols-[repeat(auto-fill,minmax(185.2px,1fr))] justify-items-start gap-x-1 gap-y-5">
                                                {item.list.map((film) => (
                                                    <FilmGridItem
                                                        key={film.id}
                                                        className="h-[277.79px] w-[185.2px]"
                                                        filmData={film}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </TabsContent>
                        </Tabs>
                    </div>
                </div>
            )}
        </div>
    )
}
