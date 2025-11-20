"use server"

import { revalidateTag } from "next/cache"

export async function revalidateCommentTag() {
    revalidateTag("comment")
}

export async function revalidateFilmTag() {
    revalidateTag("film")
}

export async function revalidateFilmsTag() {
    revalidateTag("films")
}

export async function revalidateSubscriptionTag() {
    revalidateTag("subscription")
}

export async function revalidateUsersTag() {
    revalidateTag("users")
}

export async function revalidateActorsTag() {
    revalidateTag("actors")
}
