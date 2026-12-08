import axios from 'axios';

const API_URL = 'http://localhost:8080/api';

// Clients
export const getClients = async () => {
    const res = await axios.get(`${API_URL}/clients`);
    return res.data;
};
export const createClient = async (data) => {
    const res = await axios.post(`${API_URL}/clients`, data);
    return res.data;
};
export const updateClient = async (id, data) => {
    const res = await axios.put(`${API_URL}/clients/${id}`, data);
    return res.data;
};
export const deleteClient = async (id) => {
    const res = await axios.delete(`${API_URL}/clients/${id}`);
    return res.data;
};

// Products
export const getProducts = async () => {
    const res = await axios.get(`${API_URL}/products`);
    return res.data;
};
export const createProduct = async (data) => {
    const res = await axios.post(`${API_URL}/products`, data);
    return res.data;
};
export const updateProduct = async (id, data) => {
    const res = await axios.put(`${API_URL}/products/${id}`, data);
    return res.data;
};
export const deleteProduct = async (id) => {
    const res = await axios.delete(`${API_URL}/products/${id}`);
    return res.data;
};

// Tickets
export const getTickets = async () => {
    const res = await axios.get(`${API_URL}/tickets`);
    return res.data;
};
export const createTicket = async (ticketData) => {
    const res = await axios.post(`${API_URL}/tickets`, ticketData);
    return res.data;
};

// Admin Endpoints
export const loginAdmin = async (credentials) => {
    const res = await axios.post(`${API_URL}/admins/login`, credentials);
    return res.data;
};

export const getAdmins = async () => {
    const res = await axios.get(`${API_URL}/admins`);
    return res.data;
};

const getRequesterConfig = () => {
    const adminId = localStorage.getItem('adminId');
    return adminId ? { headers: { 'Requester-Id': adminId } } : {};
};

export const createAdmin = async (admin) => {
    const res = await axios.post(`${API_URL}/admins`, admin, getRequesterConfig());
    return res.data;
};

export const updateAdmin = async (id, admin) => {
    const res = await axios.put(`${API_URL}/admins/${id}`, admin, getRequesterConfig());
    return res.data;
};

export const deleteAdmin = async (id) => {
    const res = await axios.delete(`${API_URL}/admins/${id}`, getRequesterConfig());
    return res.data;
};

// Suppliers
export const getSuppliers = async () => {
    const res = await axios.get(`${API_URL}/suppliers`);
    return res.data;
};
export const createSupplier = async (data) => {
    const res = await axios.post(`${API_URL}/suppliers`, data);
    return res.data;
};
export const updateSupplier = async (id, data) => {
    const res = await axios.put(`${API_URL}/suppliers/${id}`, data);
    return res.data;
};
export const deleteSupplier = async (id) => {
    const res = await axios.delete(`${API_URL}/suppliers/${id}`);
    return res.data;
};

// Ingredients
export const getIngredients = async () => {
    const res = await axios.get(`${API_URL}/ingredients`);
    return res.data;
};
export const createIngredient = async (data) => {
    const res = await axios.post(`${API_URL}/ingredients`, data);
    return res.data;
};
export const updateIngredient = async (id, data) => {
    const res = await axios.put(`${API_URL}/ingredients/${id}`, data);
    return res.data;
};
export const deleteIngredient = async (id) => {
    const res = await axios.delete(`${API_URL}/ingredients/${id}`);
    return res.data;
};

// Recipes
export const getRecipes = async () => {
    const res = await axios.get(`${API_URL}/recipes`);
    return res.data;
};
export const getRecipeByProduct = async (productId) => {
    try {
        const res = await axios.get(`${API_URL}/recipes/product/${productId}`);
        return res.data;
    } catch(e) {
        return null; // Not all products have recipes
    }
};
export const createOrUpdateRecipe = async (data) => {
    const res = await axios.post(`${API_URL}/recipes`, data);
    return res.data;
};
export const deleteRecipe = async (id) => {
    const res = await axios.delete(`${API_URL}/recipes/${id}`);
    return res.data;
};

// Attendants
export const getAttendants = async () => {
    const res = await axios.get(`${API_URL}/attendants`);
    return res.data;
};
export const createAttendant = async (data) => {
    const res = await axios.post(`${API_URL}/attendants`, data);
    return res.data;
};
export const updateAttendant = async (id, data) => {
    const res = await axios.put(`${API_URL}/attendants/${id}`, data);
    return res.data;
};
export const deleteAttendant = async (id) => {
    const res = await axios.delete(`${API_URL}/attendants/${id}`);
    return res.data;
};

// Messages
export const getMessages = async (email) => {
    const res = await axios.get(`${API_URL}/messages?email=${encodeURIComponent(email)}`);
    return res.data;
};
export const sendMessage = async (formData) => {
    const res = await axios.post(`${API_URL}/messages`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
    return res.data;
};
