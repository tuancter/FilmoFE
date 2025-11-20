interface Props {
    type: "film-not-uploaded" | "film-processing"
}

export default function WatchNotContentReady({ type }: Props) {
    return (
        <div className="border border-transparent px-5">
            <div className="mt-10 flex h-[770px]">
                <div className="m-auto">
                    {type === "film-not-uploaded"
                        ? "Hiện chưa có nội dung phim, vui lòng quay lại sau !"
                        : "Nội dung phim đang được hệ thống xử lý, vui lòng quay lại sau !"}
                </div>
            </div>
        </div>
    )
}
