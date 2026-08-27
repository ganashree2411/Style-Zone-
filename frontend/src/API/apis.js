import axios from "axios";

const API_URL = "http://localhost:5001";

// SIGNUP
export const signup = (data) => {
    return axios.post(`${API_URL}/users/signup`, data);
};
// GET SINGLE PRODUCT
export const getProductById = (id) => {
    return axios.get(
        `${API_URL}/products/${id}`
    );
};
// LOGIN
export const login = (data) => {
    return axios.post(`${API_URL}/users/login`, data);
};

// ADD PRODUCT
export const addProduct = (formData, token) => {
    return axios.post(
        `${API_URL}/products/create`,
        formData,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );
};

// GET ALL PRODUCTS → HOME
export const getAllProducts = () => {
    return axios.get(`${API_URL}/products`);
};

// GET MY PRODUCTS → MY LIST
export const getMyProducts = (token) => {
    return axios.get(
        `${API_URL}/products/my-list`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );
};

// UPDATE PRODUCT

export const updateProduct = (productId, formData, token) => {
    return axios.put(
        `${API_URL}/products/update/${productId}`,
        formData,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );
};
// DELETE PRODUCT
export const deleteProduct = (productId, token) => {
    return axios.delete(
        `${API_URL}/products/delete/${productId}`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );
};