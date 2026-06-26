import axiosInstance from "../axios/axiosInstance";

export const getAllLogs = async (filters: any) => {
    const response = await axiosInstance.post('/logs/get-logs', filters);
    return response.data.data;
}