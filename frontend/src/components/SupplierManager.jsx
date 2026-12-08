import React, { useEffect, useState } from 'react';
import { createSupplier, updateSupplier, deleteSupplier } from '../services/api';
import { useLanguage } from '../LanguageContext';
import { usePreload } from '../PreloadContext';

const SupplierManager = () => {
    const { t } = useLanguage();
    const { suppliers, reloadSuppliers } = usePreload();
    const [formData, setFormData] = useState({ id: '', name: '', contactEmail: '', contactPhone: '', address: '' });
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        reloadSuppliers();
    }, []);



    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditing) {
                await updateSupplier(formData.id, formData);
            } else {
                await createSupplier(formData);
            }
            setFormData({ id: '', name: '', contactEmail: '', contactPhone: '', address: '' });
            setIsEditing(false);
            reloadSuppliers();
        } catch (error) {
            console.error("Error saving supplier", error);
        }
    };

    const handleEdit = (supplier) => {
        setFormData(supplier);
        setIsEditing(true);
    };

    const handleDelete = async (id) => {
        try {
            await deleteSupplier(id);
            reloadSuppliers();
        } catch (error) {
            console.error("Error deleting supplier", error);
        }
    };

    return (
        <div style={{animation: 'fadeIn 0.5s ease'}}>
            <div style={{ marginBottom: '2rem' }}>
                <h2>{t('sup_title')}</h2>
                <p style={{ color: 'var(--text-secondary)' }}>{t('sup_desc')}</p>
            </div>

            <div className="grid-3" style={{ gridTemplateColumns: '1fr 2fr' }}>
                <div className="glass-panel">
                    <h3 style={{ marginBottom: '1.5rem' }}>{isEditing ? t('sup_edit') : t('sup_add')}</h3>
                    <form onSubmit={handleSubmit}>
                        <input type="text" name="name" placeholder={t('sup_name')} value={formData.name} onChange={handleChange} required />
                        <input type="email" name="contactEmail" placeholder={t('sup_email')} value={formData.contactEmail} onChange={handleChange} required />
                        <input type="text" name="contactPhone" placeholder={t('sup_phone')} value={formData.contactPhone} onChange={handleChange} required />
                        <input type="text" name="address" placeholder={t('sup_address')} value={formData.address} onChange={handleChange} required />
                        
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                            <button type="submit" style={{ flex: 1 }}>{isEditing ? t('sup_save') : t('sup_save')}</button>
                            {isEditing && (
                                <button type="button" className="danger" onClick={() => {
                                    setIsEditing(false);
                                    setFormData({ id: '', name: '', contactEmail: '', contactPhone: '', address: '' });
                                }}>{t('sup_cancel')}</button>
                            )}
                        </div>
                    </form>
                </div>

                <div className="glass-panel">
                    <h3 style={{ marginBottom: '1.5rem' }}>{t('sup_list')}</h3>
                    <div style={{ overflowX: 'auto' }}>
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>{t('sup_name')}</th>
                                    <th>{t('sup_email')} / {t('sup_phone')}</th>
                                    <th>{t('sup_address')}</th>
                                    <th>Status</th>
                                    <th>{t('adm_actions')}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {suppliers.map(s => (
                                    <tr key={s.id}>
                                        <td>#{s.id}</td>
                                        <td style={{ fontWeight: '600' }}>{s.name}</td>
                                        <td>
                                            <div>{s.contactEmail}</div>
                                            <small style={{ color: 'var(--text-secondary)' }}>{s.contactPhone}</small>
                                        </td>
                                        <td>{s.address}</td>
                                        <td>
                                            {s.clockedIn ? (
                                                <span style={{ fontWeight: '600' }}>{t('att_active')}</span>
                                            ) : (
                                                <span style={{ color: 'var(--text-secondary)' }}>
                                                    {s.lastLogout ? `${t('att_logged_out')} ${new Date(s.lastLogout).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : '--'}
                                                </span>
                                            )}
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button type="button" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={() => handleEdit(s)}>{t('adm_btn_edit')}</button>
                                                <button type="button" className="danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={() => handleDelete(s.id)}>{t('adm_btn_delete')}</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {suppliers.length === 0 && (
                                    <tr>
                                        <td colSpan="6" style={{ textAlign: 'center', opacity: 0.5, padding: '2rem' }}>{t('sup_no_found')}</td>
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

export default SupplierManager;
