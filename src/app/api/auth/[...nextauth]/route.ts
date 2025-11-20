import { sendRequest } from "@/utils/fetch.wrapper"
import NextAuth, { AuthOptions } from "next-auth"
import { JWT } from "next-auth/jwt"

import CredentialsProvider from "next-auth/providers/credentials"
import GithubProvider from "next-auth/providers/github"
import GoogleProvider from "next-auth/providers/google"

export const authOptions: AuthOptions = {
    secret: process.env.NEXTAUTH_SECRET,
    // Configure one or more authentication providers
    providers: [
        CredentialsProvider({
            // The name to display on the sign in form (e.g. "Sign in with...")
            name: "Credentials",
            // `credentials` is used to generate a form on the sign in page.
            // You can specify which fields should be submitted, by adding keys to the `credentials` object.
            // e.g. domain, username, password, 2FA token, etc.
            // You can pass any HTML attribute to the <input> tag through the object.
            credentials: {
                username: {
                    label: "Username",
                    type: "text",
                    placeholder: "jsmith",
                },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials, req) {
                // Add logic here to look up the user from the credentials supplied
                // const user = {
                //     id: "1",
                //     name: "J Smith",
                //     email: "jsmith@example.com",
                // }

                const res = await sendRequest<IResponse<JWT>>({
                    url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/login`,
                    method: "POST",
                    body: {
                        username: credentials?.username,
                        password: credentials?.password,
                    },
                })

                if (res.success) {
                    // Any object returned will be saved in `user` property of the JWT
                    return res.data as any // chỗ này hơi tricky, sau có dịp tìm hiểu thêm
                } else {
                    // If you return null then an error will be displayed advising the user to check their details.
                    // return null
                    throw new Error(res.message)

                    // You can also Reject this callback with an Error thus the user will be sent to the error page with the error message as a query parameter
                }
            },
        }),
        GithubProvider({
            clientId: process.env.GITHUB_ID!,
            clientSecret: process.env.GITHUB_SECRET!,
        }),
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        }),
        // ...add more providers here
    ],
    callbacks: {
        async jwt({ token, account, user, trigger, session }) {
            // Persist the OAuth access_token and or the user id to the token right after signin
            // if (account) {
            //     token.accessToken = account.access_token
            //     token.id = profile.id
            // }

            if (trigger === "signIn" && account?.provider === "credentials") {
                // @ts-ignore
                token.accessToken = user.accessToken
                // @ts-ignore
                token.user = user.user
            }

            if (trigger === "signIn" && account?.provider !== "credentials") {
                const res = await sendRequest<IResponse<JWT>>({
                    url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/oauth`,
                    method: "POST",
                    body: {
                        provider: account?.provider.toUpperCase(),
                        providerId: account?.providerAccountId,
                        email: user.email,
                        displayName: user.name,
                        avatarURL: user.image,
                    },
                })

                if (res.success && res.data) {
                    token.accessToken = res.data.accessToken
                    token.user = res.data.user
                } else {
                    console.error(
                        `Lỗi fetch data: "${res.message}" tại: "/src/app/api/auth/[...nextauth]/(callback/jwt)".`
                    )
                }
            }

            if (trigger === "update") {
                token.user = session
            }

            return token
        },
        async session({ session, token }) {
            // Send properties to the client, like an access_token and user id from a provider.
            session.accessToken = token.accessToken
            session.user = token.user

            return session
        },
        async redirect({ url, baseUrl }) {
            // Allows relative callback URLs
            if (url.startsWith("/")) return `${baseUrl}${url}`
            // Allows callback URLs on the same origin
            else if (new URL(url).origin === baseUrl) return url
            return baseUrl
        },
    },
}

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }
