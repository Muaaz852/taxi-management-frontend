import axiosInstance from "../axios/axiosInstance";

export const getAllRides = async (data: {}) => {
    const response = await axiosInstance.post('/taxi/get-rides', data);
    return response.data.data;
}


export const editRideShift = async (data: {}, id: string) => { 
    const response = await axiosInstance.put(`/taxi/edit-shift-ride/${id}`, data);
    return response.data;
}


export const deleleteRideShift = async (id: string) => { 
    const response = await axiosInstance.delete(
        `/taxi/delete-shift-ride/${id}`
      );
    return response.data;
}