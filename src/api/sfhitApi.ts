import axiosInstance from "../axios/axiosInstance";

export const getAllShifts = async (data: any) => {
    console.log(import.meta.env)
    console.log(import.meta.env.VITE_API_BASE_URL, 'api url')
    const response = await axiosInstance.post('/taxi/get-shifts', data);
    return response.data.data;
}


export const getShiftById = async(id: any, searchPayload: any) => {
    const response = await axiosInstance.post(`/taxi/get-shift/${id}`, searchPayload);
    return response.data.data;
}

export const editShift = async (id: any ,data: any) => {
    const response = await axiosInstance.put(`/taxi/edit-shift/${id}`, data)
    return response.data;
}