import axios, { CanceledError } from "axios"

const instance = axios.create({
    baseURL: process.env.NEXT_PUBLIC_BACKEND_URL,
})

// Add a request interceptor
instance.interceptors.request.use(
    function (config) {
        // Do something before the request is sent
        return config
    },
    function (error) {
        // Do something with the request error
        return Promise.reject(error)
    }
)

// Add a response interceptor
instance.interceptors.response.use(
    function (response) {
        // Any status code that lies within the range of 2xx causes this function to trigger
        // Do something with response data
        return response.data
    },
    function (error) {
        // Any status codes that fall outside the range of 2xx cause this function to trigger
        // Do something with response error

        // xử lý error của abort controller
        if (error instanceof CanceledError) {
            console.log(error.message)
        } else {
            return error.response.data
        }
        // return Promise.reject(error)
    }
)

export default instance
