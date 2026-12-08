import React, { useEffect, useState } from 'react';
import { createProduct, updateProduct, deleteProduct } from '../services/api';
import { useLanguage } from '../LanguageContext';
import { usePreload } from '../PreloadContext';

const ProductManager = () => {
    const { t } = useLanguage();
    const { products, reloadProducts } = usePreload();
    // CRUD State
    const [formData, setFormData] = useState({ id: '', name: '', description: '', price: '', stockQuantity: '', pictureBase64: '' });
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        reloadProducts();
    }, []);



    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData({ ...formData, pictureBase64: reader.result });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const numData = { ...formData, price: parseFloat(formData.price), stockQuantity: parseInt(formData.stockQuantity) };
            if (isEditing) {
                await updateProduct(formData.id, numData);
            } else {
                await createProduct(numData);
            }
            setFormData({ id: '', name: '', description: '', price: '', stockQuantity: '', pictureBase64: '' });
            setIsEditing(false);
            reloadProducts();
        } catch (error) {
            console.error("Error saving product", error);
        }
    };

    const handleEdit = (product) => {
        setFormData(product);
        setIsEditing(true);
    };

    const handleDelete = async (id) => {
        try {
            await deleteProduct(id);
            reloadProducts();
        } catch (error) {
            console.error("Error deleting product", error);
        }
    };

    return (
        <div style={{animation: 'fadeIn 0.5s ease'}}>
            <div style={{ marginBottom: '2rem' }}>
                <h2>{t('prod_title')}</h2>
                <p style={{ color: 'var(--text-secondary)' }}>{t('prod_desc')}</p>
            </div>

            <div className="grid-3" style={{ gridTemplateColumns: '1fr 2fr' }}>
                <div className="glass-panel">
                    <h3 style={{ marginBottom: '1.5rem' }}>{isEditing ? t('prod_edit') : t('prod_add')}</h3>
                    <form onSubmit={handleSubmit}>
                        <input type="text" name="name" placeholder={t('prod_name')} value={formData.name} onChange={handleChange} required />
                        <input type="text" name="description" placeholder={t('prod_desc_ph')} value={formData.description} onChange={handleChange} required />
                        <input type="number" step="0.01" name="price" placeholder={t('prod_price')} value={formData.price} onChange={handleChange} required />
                        <input type="number" name="stockQuantity" placeholder={t('prod_stock')} value={formData.stockQuantity} onChange={handleChange} required />
                        <input type="file" accept="image/*" onChange={handleFileChange} style={{marginBottom: '1rem', padding: '0.5rem', background: 'transparent', border: '1px dashed var(--input-border)'}} />
                        
                        {formData.pictureBase64 && (
                            <div style={{textAlign: 'center', marginBottom: '1rem'}}>
                                <img src={formData.pictureBase64} alt="Preview" style={{maxWidth: '100%', maxHeight: '150px', borderRadius: '8px', objectFit: 'contain'}} />
                            </div>
                        )}
                        
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                            <button type="submit" style={{ flex: 1 }}>{isEditing ? t('prod_update') : t('prod_save')}</button>
                            {isEditing && (
                                <button type="button" className="danger" onClick={() => {
                                    setIsEditing(false);
                                    setFormData({ id: '', name: '', description: '', price: '', stockQuantity: '', pictureBase64: '' });
                                }}>{t('prod_cancel')}</button>
                            )}
                        </div>
                    </form>
                </div>

                <div className="glass-panel">
                    <h3 style={{ marginBottom: '1.5rem' }}>{t('prod_current_stock')}</h3>
                    <div style={{ overflowX: 'auto' }}>
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>{t('prod_info')}</th>
                                    <th>{t('prod_price')}</th>
                                    <th>{t('prod_stock')}</th>
                                    <th>{t('prod_action')}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.map(p => (
                                    <tr key={p.id}>
                                        <td>#{p.id}</td>
                                        <td>
                                            <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
                                                {p.pictureBase64 ? 
                                                    <img src={p.pictureBase64} alt={p.name} style={{width:'50px', height:'50px', objectFit:'cover', borderRadius:'8px', border: '1px solid var(--panel-border)'}} /> 
                                                : 
                                                    <div style={{width:'50px', height:'50px', background:'var(--panel-border)', borderRadius:'8px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.7rem', color:'var(--text-secondary)'}}>{t('pos_no_img')}</div>
                                                }
                                                <div>
                                                    <strong>{p.name}</strong><br/>
                                                    <small style={{color:'var(--text-secondary)'}}>{p.description}</small>
                                                </div>
                                            </div>
                                        </td>
                                        <td>${Number(p.price).toFixed(2)}</td>
                                        <td>
                                            <span style={{ padding: '4px 8px', borderRadius: '4px', background: p.stockQuantity < 20 ? 'rgba(239,68,68,0.2)' : 'rgba(52,211,153,0.2)', color: p.stockQuantity < 20 ? '#ef4444' : '#34d399' }}>
                                                {p.stockQuantity} {t('prod_units')}
                                            </span>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button type="button" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={() => handleEdit(p)}>{t('prod_btn_edit')}</button>
                                                <button type="button" className="danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={() => handleDelete(p.id)}>{t('prod_btn_delete')}</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {products.length === 0 && (
                                    <tr>
                                        <td colSpan="5" style={{ textAlign: 'center', opacity: 0.5, padding: '2rem' }}>{t('prod_no_found')}</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductManager;
