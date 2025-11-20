import queryString from "query-string"

export const sendRequest = async <T>(props: IRequest) => {
    //type
    let {
        url,
        method,
        body,
        queryParams = {},
        useCredentials = false,
        headers = {},
        nextOption = {},
        fetchOption = {},
    } = props

    const options: any = {
        method: method,
        // by default setting the content-type to be json type
        headers: new Headers({
            "content-type": "application/json",
            ...headers,
        }),
        body: body ? JSON.stringify(body) : null,
        ...nextOption,
        ...fetchOption,
    }
    if (useCredentials) options.credentials = "include"

    if (queryParams) {
        url = queryString.stringifyUrl({ url, query: queryParams })
    }

    return fetch(url, options).then((res) => {
        if (res.ok) {
            return res.json() as T //generic
        } else {
            return res.json().then(function (json) {
                // to be able to access error status when you catch the error
                return {
                    success: false,
                    message: json?.message ?? "",
                    // error: json?.error ?? "",
                } as T
            })
        }
    })
}

export const sendFileRequest = async <T>(props: IRequest) => {
    let {
        url,
        method,
        body,
        queryParams = {},
        useCredentials = false,
        headers = {},
        nextOption = {},
        fetchOption = {},
    } = props

    const options: any = {
        method: method,
        headers: new Headers({
            ...headers,
        }),
        body: body ?? null,
        ...nextOption,
        fetchOption,
    }
    if (useCredentials) options.credentials = "include"

    if (queryParams) {
        url = queryString.stringifyUrl({ url, query: queryParams })
    }

    return fetch(url, options).then((res) => {
        if (res.ok) {
            return res.json() as T //generic
        } else {
            return res.json().then(function (json) {
                return {
                    statusCode: res.status,
                    message: json?.message ?? "",
                    error: json?.error ?? "",
                } as T
            })
        }
    })
}
