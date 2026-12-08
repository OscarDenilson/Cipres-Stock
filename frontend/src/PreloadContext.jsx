import React, { createContext, useContext, useState, useEffect } from 'react';
import * as api from './services/api';

const PreloadContext = createContext();

export const usePreload = () => useContext(PreloadContext);

export const PreloadProvider = ({ children, isAuthenticated }) => {
    const [clients, setClients] = useState([]);
    const [products, setProducts] = useState([]);
    const [tickets, setTickets] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [ingredients, setIngredients] = useState([]);
    const [recipes, setRecipes] = useState([]);
    const [attendants, setAttendants] = useState([]);
    const [admins, setAdmins] = useState([]);
    const [loading, setLoading] = useState(false);

    const reloadClients = async () => {
        try {
            let data = await api.getClients();
            if (data.length === 0) {
                await api.createClient({ name: "Walmart Sucursal 21", email: "compras@walmart.com", phone: "555-010-0202" });
                await api.createClient({ name: "Cafetería La Parroquia", email: "insumos@laparroquia.mx", phone: "555-909-8080" });
                data = await api.getClients();
            }
            setClients(data);
        } catch (e) { console.error(e); }
    };

    const reloadProducts = async () => {
        try {
            let data = await api.getProducts();
            if (data.length === 0) {
                await api.createProduct({ name: "Baguette Rústico", code: "BAG01", price: 25.0, stock: 40 });
                await api.createProduct({ name: "Concha de Vainilla", code: "CON01", price: 12.0, stock: 60 });
                data = await api.getProducts();
            }
            setProducts(data);
        } catch (e) { console.error(e); }
    };

    const reloadTickets = async () => {
        try {
            const data = await api.getTickets();
            setTickets(data);
        } catch (e) { console.error(e); }
    };

    const reloadSuppliers = async () => {
        try {
            const data = await api.getSuppliers();
            setSuppliers(data);
        } catch (e) { console.error(e); }
    };

    const reloadIngredients = async () => {
        try {
            const data = await api.getIngredients();
            setIngredients(data);
        } catch (e) { console.error(e); }
    };

    const reloadRecipes = async () => {
        try {
            const data = await api.getRecipes();
            setRecipes(data);
        } catch (e) { console.error(e); }
    };

    const reloadAttendants = async () => {
        try {
            const data = await api.getAttendants();
            setAttendants(data);
        } catch (e) { console.error(e); }
    };

    const reloadAdmins = async () => {
        try {
            const data = await api.getAdmins();
            setAdmins(data);
        } catch (e) { console.error(e); }
    };

    const preloadAll = async () => {
        if (!isAuthenticated) return;
        setLoading(true);
        try {
            await Promise.all([
                reloadClients(),
                reloadProducts(),
                reloadTickets(),
                reloadSuppliers(),
                reloadIngredients(),
                reloadRecipes(),
                reloadAttendants(),
                reloadAdmins()
            ]);
        } catch (e) {
            console.error("Error preloading data", e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isAuthenticated) {
            preloadAll();
        }
    }, [isAuthenticated]);

    return (
        <PreloadContext.Provider value={{
            clients, setClients, reloadClients,
            products, setProducts, reloadProducts,
            tickets, setTickets, reloadTickets,
            suppliers, setSuppliers, reloadSuppliers,
            ingredients, setIngredients, reloadIngredients,
            recipes, setRecipes, reloadRecipes,
            attendants, setAttendants, reloadAttendants,
            admins, setAdmins, reloadAdmins,
            loading, preloadAll
        }}>
            {children}
        </PreloadContext.Provider>
    );
};
