import { create } from "zustand"

export interface ISubtitleFile {
    lang: string
    file: File
}

interface State {
    filmSlug: string
    uploadedFilm: File | null
    uploadedThumbnail: File | null
    uploadedPoster: File | null
    uploadedSubtitles: ISubtitleFile[]
    filmUploadedPercent: number
    thumbnailObjectURL: string
    posterObjectURL: string

    setFilmSlug: (slug: string) => void
    setUploadedFilm: (file: File | null) => void
    setUploadedThumbnail: (file: File | null) => void
    setUploadedPoster: (file: File | null) => void
    setUploadedSubtitles: (files: ISubtitleFile[]) => void
    setFilmUploadedPercent: (percent: number) => void
    setThumbnailObjectURL: (URL: string) => void
    setPosterObjectURL: (URL: string) => void
}

export const useStore = create<State>((set) => ({
    filmSlug: "",
    uploadedFilm: null,
    uploadedThumbnail: null,
    uploadedPoster: null,
    uploadedSubtitles: [],
    filmUploadedPercent: 0,
    thumbnailObjectURL: "",
    posterObjectURL: "",

    setFilmSlug: (slug) => set({ filmSlug: slug }),
    setUploadedFilm: (file) => set({ uploadedFilm: file }),
    setUploadedThumbnail: (file) => set({ uploadedThumbnail: file }),
    setUploadedPoster: (file) => set({ uploadedPoster: file }),
    setUploadedSubtitles: (files) => set({ uploadedSubtitles: files }),
    setFilmUploadedPercent: (percent) => set({ filmUploadedPercent: percent }),
    setThumbnailObjectURL: (URL) => set({ thumbnailObjectURL: URL }),
    setPosterObjectURL: (URL) => set({ posterObjectURL: URL }),
}))
