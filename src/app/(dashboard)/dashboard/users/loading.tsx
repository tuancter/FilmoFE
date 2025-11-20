import SimpleLoading from "@/components/shared/simple-loading"

export default function Loading() {
    return (
        <div
            key={0}
            className="h-[calc(100vh-32px)] transition-opacity duration-500 starting:opacity-0"
        >
            <SimpleLoading className="h-4/5" />
        </div>
    )
}
