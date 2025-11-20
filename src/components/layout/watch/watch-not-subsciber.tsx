import Link from "next/link"

export default function WatchNotSubscriber() {
    return (
        <div className="border border-transparent px-5">
            <div className="mt-10 flex h-[770px]">
                <div className="m-auto">
                    Phim này thuộc nội dung trả phí, vui lòng{" "}
                    <Link href={"/user/plan"} className="text-primary-color">
                        đăng ký
                    </Link>{" "}
                    trở thành hội viên của Filmo
                </div>
            </div>
        </div>
    )
}
