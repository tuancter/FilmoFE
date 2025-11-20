export default function NotSupportMobileView() {
    return (
        <div className="fixed inset-0 z-[9999] flex bg-primary-color text-primary-button-text transition-opacity duration-500 xl:hidden starting:opacity-0">
            <h1 className="m-auto max-w-[850px] text-center text-4xl font-bold">
                Website Filmo hiện chưa hỗ trợ mobile view, vui lòng xem trên
                máy tính để có trải nghiệm tốt nhất
            </h1>
        </div>
    )
}
