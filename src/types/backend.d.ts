export {}
// https://bobbyhadz.com/blog/typescript-make-types-global#declare-global-types-in-typescript

declare global {
    interface IRequest {
        url: string
        method: "GET" | "POST" | "PUT" | "DELETE"
        body?: { [key: string]: any }
        queryParams?: any
        useCredentials?: boolean
        headers?: any
        nextOption?: any
        fetchOption?: any
    }

    interface IResponse<T> {
        success: boolean
        message: string
        data?: T
    }

    // General types
    interface IUser {
        id: string
        username: string
        email: string
        displayName: string
        avatarURL?: string
        bio: string | null
        sex: "MALE" | "FEMALE" | "OTHER" | null
        address: string | null
        role: "ADMIN" | "USER"
        status: "ACTIVE" | "BANNED"
        balance: number
        currentPlan: string
        provider: "LOCAL" | "GOOGLE" | "GITHUB"
        lastLogin: string | null
        createdAt: string
        updatedAt: string
    }

    interface IPaginate<T> {
        content: T[]
        totalElements: number
        totalPages: number
        page: number
        size: number
        last: boolean
    }

    interface IFilm {
        id: string
        slug: string
        title: string
        originalTitle: string
        englishTitle: string
        author: string
        description: string
        country: string
        releaseDate: string
        vip: boolean
        viewCount: number
        likeCount: number
        imdbRating: number
        ageRestriction: "AGE13" | "AGE16" | "AGE18" | "ALL"
        createdAt: string
        updatedAt: string
        topics: ITopic[]
        actors: IActor[]
        metadata: IMetadata
        liked: boolean
    }

    interface ITopic {
        id: string
        name: string
        description: string
        createdAt: string
        updatedAt: string
    }

    interface IActor {
        id: string
        name: string
        avatarURL: string | null
        bio: string | null
        birthday: string | null
        nationality: string
        sex: "MALE" | "FEMALE" | "OTHER"
        createdAt: string
        updatedAt: string
    }

    interface IComment {
        id: string
        filmId: string
        user: IUser
        content: string
        parentId: string | null
        likeCount: number
        createdAt: string
        updatedAt: string
        replies: IComment[]
        canModify: boolean
        liked: boolean
    }

    interface IFilmProgress {
        watchedSecond: number
        watchedPercent: number
        watchedAt: string
    }

    interface IFilmFavorite {
        film: IFilm
        favoritedAt: string
    }

    interface IFilmWatched extends IFilmProgress {
        film: IFilm
    }

    // Metadata assets types
    interface IMetadata {
        slug: string
        duration: number
        quality: TQuality
        previewGenerated: boolean
        hlsGenerated: boolean
        assets: {
            video?: string
            hls?: THls
            poster?: string
            thumbnail?: string
            preview?: TPreview
            subtitles?: TSubtitle[]
        }
        createdAt: string
        updatedAt: string
    }

    type TQuality = "480p" | "720p" | "1080p"

    type THls = {
        master: string
        variants: {
            quality: TQuality
            path: string
        }[]
    }

    type TPreview = {
        path: string
        vtt: string
    }

    type TSubtitle = {
        lang: string
        path: string
    }

    // Notification, subscription, transaction types
    interface INotification {
        id: string
        userId: string
        category: "PAYMENT" | "SUBSCRIPTION" | "ADMIN" | "SYSTEM"
        channel: "IN_APP"
        title: string
        content: string
        read: boolean
        createdAt: string
    }

    interface ISubscriptionPlan {
        id: number
        code: string
        name: string
        description: string
        pricePerMonth: number
        allowVip: boolean
        maxQualityP: number
        defaultPlan: boolean
        trial: boolean
        trialDays: number
        active: boolean
        createdAt: string
        updatedAt: string
    }

    interface ISubscription {
        id: number
        planId: number
        planCode: string
        planName: string
        startAt: string
        expireAt: string
        autoRenew: boolean
        renewPeriodMonths?: number
        active: boolean
        amountPaid: number
        paymentReference?: string
        createdAt: string
    }

    interface ITransaction {
        id: number
        type: "TOPUP" | "SUBSCRIPTION_PURCHASE" | "REFUND"
        status: "PENDING" | "SUCCESS" | "FAILED"
        amount: number
        beforeBalance: number
        afterBalance: number
        vnPayTxnRef: string | null
        vnPayResponseCode: string | null
        vnPayOrderInfo: string | null
        createdAt: string
    }

    // Statistic types
    interface IStatistics {
        metadata: {
            startDate: string
            endDate: string
            period: "day" | "month"
            fillZero: boolean
            maxRange: number
        }
        general: {
            totalUsers: number
            totalActiveUsers: number
            totalSubscribers: number
            totalFilms: number
            totalTransactions: number
            totalRevenue: number
            avgRevenuePerUser: number
            totalSubscriptions: number
            averageWatchPerUser: number
            totalViews: number
        }

        revenueByPeriod: {
            date: string
            amount: number
        }[]

        newUsersByPeriod: {
            date: string
            count: number
        }[]

        viewByPeriod: {
            date: string
            count: number
        }[]

        planBreakdown: {
            code: string
            name: string
            activeUsers: number
            revenue: number
        }[]

        topViewedFilms: {
            title: string
            count: number
        }[]

        topLikedFilms: {
            title: string
            count: number
        }[]

        viewsByTopics: {
            topicName: string
            totalViews: number
        }[]
    }
}
