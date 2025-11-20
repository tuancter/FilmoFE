"use client"

import {
    useQuery,
    useMutation,
    useQueryClient,
    QueryClient,
    QueryClientProvider,
} from "@tanstack/react-query"

// Create a client
const queryClient = new QueryClient()

export default function TanstackQueryProvider({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        // Provide the client to your App
        <QueryClientProvider client={queryClient}>
            {children}
        </QueryClientProvider>
    )
}
