import React, { useEffect, useState } from 'react';
import { createIngredient, updateIngredient, deleteIngredient } from '../services/api';
import { useLanguage } from '../LanguageContext';
import { usePreload } from '../PreloadContext';

const IngredientManager = () => {
    const { t } = useLanguage();
    const { 
        ingredients, reloadIngredients, 
        suppliers, reloadSuppliers 
    } = usePreload();
    const [formData, setFormData] = useState({ id: '', name: '', stockQuantity: '', unitOfMeasure: '', unitCost: '', supplierId: '', picture: '' });
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        reloadIngredients();
        reloadSuppliers();
    }, []);



    const handleChange = (e) => {
        if (e.target.name === 'picture') {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onloadend = () => {
                    setFormData(prev => ({ ...prev, picture: reader.result }));
                };
                reader.readAsDataURL(file);
            }
        } else {
            setFormData({ ...formData, [e.target.name]: e.target.value });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Need to convert empty string to null for supplierId
            const submissionData = { ...formData, supplierId: formData.supplierId === '' ? null : formData.supplierId };
            
            if (isEditing) {
                await updateIngredient(formData.id, submissionData);
            } else {
                await createIngredient(submissionData);
            }
            setFormData({ id: '', name: '', stockQuantity: '', unitOfMeasure: '', unitCost: '', supplierId: '', picture: '' });
            setIsEditing(false);
            reloadIngredients();
        } catch (error) {
            console.error("Error saving ingredient", error);
        }
    };

    const handleEdit = (ingredient) => {
        setFormData({
            id: ingredient.id,
            name: ingredient.name,
            stockQuantity: ingredient.stockQuantity,
            unitOfMeasure: ingredient.unitOfMeasure,
            unitCost: ingredient.unitCost !== undefined && ingredient.unitCost !== null ? ingredient.unitCost : '',
            supplierId: ingredient.supplier ? ingredient.supplier.id : '',
            picture: ingredient.picture || ''
        });
        setIsEditing(true);
    };

    const handleDelete = async (id) => {
        try {
            await deleteIngredient(id);
            reloadIngredients();
        } catch (error) {
            console.error("Error deleting ingredient", error);
        }
    };

    const userRole = localStorage.getItem('adminRole');
    const isAdmin = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';

    return (
        <div style={{animation: 'fadeIn 0.5s ease'}}>
            <div style={{ marginBottom: '2rem' }}>
                <h2>{t('ing_title')}</h2>
                <p style={{ color: 'var(--text-secondary)' }}>{t('ing_desc')}</p>
            </div>

            <div className="grid-3" style={{ gridTemplateColumns: isAdmin ? '1fr 2fr' : '1fr' }}>
                {isAdmin && (
                    <div className="glass-panel">
                        <h3 style={{ marginBottom: '1.5rem' }}>{isEditing ? t('ing_edit') : t('ing_add')}</h3>
                        <form onSubmit={handleSubmit}>
                            <input type="text" name="name" placeholder={t('ing_name')} value={formData.name} onChange={handleChange} required />
                            <input type="number" step="0.01" name="stockQuantity" placeholder={t('ing_stock')} value={formData.stockQuantity} onChange={handleChange} required />
                            <input type="text" name="unitOfMeasure" placeholder={t('ing_uom')} value={formData.unitOfMeasure} onChange={handleChange} required />
                            <input type="number" step="0.01" name="unitCost" placeholder={t('ing_cost') || 'Unit Cost'} value={formData.unitCost} onChange={handleChange} required />
                            <select name="supplierId" value={formData.supplierId} onChange={handleChange}>
                                <option value="">-- {t('ing_supp')} --</option>
                                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '0.2rem', color: 'var(--text-secondary)' }}>Picture (Optional)</label>
                                <input type="file" accept="image/*" name="picture" onChange={handleChange} style={{ padding: '0.5rem', background: 'var(--input-bg)' }} />
                                {formData.picture && <img src={formData.picture} alt="Preview" style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px', marginTop: '0.5rem' }} />}
                            </div>
                            
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <button type="submit" style={{ flex: 1 }}>{isEditing ? t('ing_save') : t('ing_save')}</button>
                                {isEditing && (
                                    <button type="button" className="danger" onClick={() => {
                                        setIsEditing(false);
                                        setFormData({ id: '', name: '', stockQuantity: '', unitOfMeasure: '', unitCost: '', supplierId: '', picture: '' });
                                    }}>{t('ing_cancel')}</button>
                                )}
                            </div>
                        </form>
                    </div>
                )}

                <div className="glass-panel">
                    <h3 style={{ marginBottom: '1.5rem' }}>{t('ing_list')}</h3>
                    <div style={{ overflowX: 'auto' }}>
                        <table>
                            <thead>
                                <tr>
                                    <th>Pic</th>
                                    <th>ID</th>
                                    <th>{t('ing_name')}</th>
                                    <th>{t('ing_stock')}</th>
                                    <th>{t('ing_cost') || 'Unit Cost'}</th>
                                    <th>{t('ing_supp')}</th>
                                    {isAdmin && <th>{t('adm_actions')}</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {ingredients.map(ing => (
                                    <tr key={ing.id}>
                                        <td>
                                            {ing.picture ? (
                                                <img src={ing.picture} alt={ing.name} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} />
                                            ) : (
                                                <div style={{ width: '40px', height: '40px', background: 'var(--panel-border)', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>N/A</div>
                                            )}
                                        </td>
                                        <td>#{ing.id}</td>
                                        <td style={{ fontWeight: '600' }}>{ing.name}</td>
                                        <td>
                                            <span style={{ padding: '4px 8px', borderRadius: '4px', background: ing.stockQuantity < 5 ? 'rgba(239,68,68,0.2)' : 'rgba(52,211,153,0.2)', color: ing.stockQuantity < 5 ? '#ef4444' : '#34d399' }}>
                                                {ing.stockQuantity} {ing.unitOfMeasure}
                                            </span>
                                        </td>
                                        <td style={{ fontWeight: '600' }}>
                                            ${Number(ing.unitCost || 0).toFixed(2)}
                                        </td>
                                        <td>
                                            {ing.supplier ? (
                                                <span>{ing.supplier.name}</span>
                                            ) : (
                                                <span style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>None</span>
                                            )}
                                        </td>
                                        {isAdmin && (
                                            <td>
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <button type="button" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={() => handleEdit(ing)}>{t('adm_btn_edit')}</button>
                                                    <button type="button" className="danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={() => handleDelete(ing.id)}>{t('adm_btn_delete')}</button>
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                                {ingredients.length === 0 && (
                                    <tr>
                                        <td colSpan={isAdmin ? 7 : 6} style={{ textAlign: 'center', opacity: 0.5, padding: '2rem' }}>{t('ing_no_found')}</td>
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

export default IngredientManager;
