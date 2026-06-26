import axiosInstance from "../axios/axiosInstance";

export const login = async (data: any) => {
    const response = await axiosInstance.post('/auth/login', data );
    return response.data
}