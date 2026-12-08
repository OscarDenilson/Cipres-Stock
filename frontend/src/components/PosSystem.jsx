import React, { useState, useEffect } from 'react';
import { createTicket } from '../services/api';
import { useLanguage } from '../LanguageContext';
import { usePreload } from '../PreloadContext';

const PosSystem = () => {
    const { t } = useLanguage();
    const { 
        products, reloadProducts, 
        tickets, reloadTickets, 
        clients, reloadClients 
    } = usePreload();
    const [cart, setCart] = useState([]);
    const [successMsg, setSuccessMsg] = useState('');
    const [selectedClient, setSelectedClient] = useState('');

    const orderCounter = tickets.length + 1;

    useEffect(() => {
        reloadProducts();
        reloadTickets();
        reloadClients();
    }, []);

    const addToCart = (product) => {
        setCart(prev => {
            const existing = prev.find(item => item.product.id === product.id);
            if (existing) {
                return prev.map(item => item.product.id === product.id 
                    ? { ...item, quantity: item.quantity + 1, subTotal: (item.quantity + 1) * product.price }
                    : item);
            }
            return [...prev, { product, quantity: 1, unitPrice: product.price, subTotal: product.price }];
        });
    };

    const removeFromCart = (productId) => {
        setCart(prev => prev.filter(item => item.product.id !== productId));
    };

    const submitTicket = async () => {
        if (cart.length === 0) return;

        const totalAmount = cart.reduce((acc, item) => acc + item.subTotal, 0);
        const ticketData = {
            totalAmount,
            items: cart.map(item => ({
                product: { id: item.product.id },
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                subTotal: item.subTotal
            }))
        };

        if (selectedClient && selectedClient !== "") {
            ticketData.client = { id: selectedClient };
        }

        ticketData.creatorName = localStorage.getItem('adminName') || 'Guest';

        try {
            await createTicket(ticketData);
            setSuccessMsg(`${t('pos_success')} Order #${orderCounter}`);
            alert(`${t('pos_success')} Order #${orderCounter}`);
            setCart([]);
            setSelectedClient('');
            reloadTickets();
            reloadProducts();
        } catch (error) {
            console.error("Ticket submission failed:", error.response?.data || error);
            const data = error.response?.data;
            const errorText = data?.error ? data.error : (data?.message || 'An error occurred when submitting the ticket (maybe out of stock?).');
            setSuccessMsg(`❌ Error: ${errorText}`);
            setTimeout(() => setSuccessMsg(''), 5000);
        }
    };

    const total = cart.reduce((acc, item) => acc + item.subTotal, 0);

    return (
        <div className="grid-3" style={{animation: 'fadeIn 0.5s ease'}}>
            <div className="glass-panel" style={{ gridColumn: 'span 2' }}>
                <h2>{t('pos_catalog')}</h2>
                <div className="grid-3" style={{ marginTop: '1rem' }}>
                    {products.map(p => (
                        <div key={p.id} className="glass-panel" style={{ padding: '0', cursor: 'pointer', textAlign: 'center', overflow: 'hidden', display: 'flex', flexDirection: 'column' }} onClick={() => addToCart(p)}>
                            <div style={{ height: '140px', background: 'var(--panel-border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                {p.pictureBase64 ? (
                                    <img src={p.pictureBase64} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{t('pos_no_img')}</span>
                                )}
                            </div>
                            <div style={{ padding: '1rem' }}>
                                <h4 style={{ margin: '0 0 0.5rem 0' }}>{p.name}</h4>
                                <p style={{ color: 'var(--accent-color)', fontWeight: 'bold', margin: '0' }}>${p.price.toFixed(2)}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="glass-panel">
                <h2>{t('pos_current_order')} #{orderCounter}</h2>

                <div style={{ marginTop: '1rem' }}>
                    <select 
                        value={selectedClient} 
                        onChange={e => setSelectedClient(e.target.value)}
                        style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--panel-border)', background: 'var(--bg-color)', color: 'var(--text-color)' }}
                    >
                        <option value="">{t('pos_select_client')}</option>
                        {clients.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>
                </div>

                <div style={{ minHeight: '300px', margin: '2rem 0' }}>
                    {cart.map((item, idx) => (
                        <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--panel-border)', paddingBottom: '0.5rem' }}>
                            <span>{item.quantity}x {item.product.name}</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <span>${item.subTotal.toFixed(2)}</span>
                                <button 
                                    className="danger" 
                                    style={{ padding: '0.2rem 0.5rem', fontSize: '0.8rem', background: 'transparent', border: '1px solid var(--danger)', color: 'var(--danger)', borderRadius: '4px', cursor: 'pointer' }}
                                    onClick={() => removeFromCart(item.product.id)}
                                >
                                    X
                                </button>
                            </div>
                        </div>
                    ))}
                    {cart.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>{t('pos_cart_empty')}</p>}
                </div>

                <div style={{ borderTop: '2px solid var(--panel-border)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', fontSize: '1.5rem', fontWeight: 'bold' }}>
                    <span>{t('pos_total')}</span>
                    <span style={{ color: 'var(--accent-color)' }}>${total.toFixed(2)}</span>
                </div>

                <button 
                    style={{ width: '100%', marginTop: '2rem', padding: '1rem' }} 
                    disabled={cart.length === 0}
                    onClick={submitTicket}
                >
                    {t('pos_submit')}
                </button>
                {successMsg && <p style={{ color: '#34d399', marginTop: '1rem', textAlign: 'center', background: 'rgba(52,211,153,0.1)', padding: '0.5rem', borderRadius: '8px' }}>{successMsg}</p>}
            </div>
        </div>
    );
};

export default PosSystem;
