import Footer from "@/components/layout/footer/footer"
import Header from "@/components/layout/header/header"
import AuthModalProvider from "@/components/provider/auth.modal.provider"
import FooterObserverProvider from "@/components/provider/footer.observer.provider"
import { sendRequest } from "@/utils/fetch.wrapper"

export default async function MainLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const topicsData = await sendRequest<IResponse<IPaginate<ITopic>>>({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/topics`,
        method: "GET",
        queryParams: {
            page: 0,
            size: 20, // limit 20
            // sort default
        },
    }).then((res) => res.data?.content)

    if (!topicsData) {
        return `Lỗi fetch data tại: "/src/app/(main)/layout.tsx".`
    }

    return (
        <section className="bg-(--bg-color) text-neutral-50/90">
            <AuthModalProvider>
                <FooterObserverProvider>
                    <Header topicsData={topicsData} />
                    {children}
                    <Footer className="" />
                </FooterObserverProvider>
            </AuthModalProvider>
        </section>
    )
}
