import React, { useEffect, useState } from 'react';
import { createClient, updateClient, deleteClient } from '../services/api';
import { useLanguage } from '../LanguageContext';
import { usePreload } from '../PreloadContext';

const ClientManager = () => {
    const { t } = useLanguage();
    const { clients, reloadClients } = usePreload();
    // CRUD State
    const [formData, setFormData] = useState({ id: '', name: '', email: '', phone: '' });
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        reloadClients();
    }, []);



    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditing) {
                await updateClient(formData.id, formData);
            } else {
                await createClient(formData);
            }
            setFormData({ id: '', name: '', email: '', phone: '' });
            setIsEditing(false);
            reloadClients();
        } catch (error) {
            console.error("Error saving client", error);
        }
    };

    const handleEdit = (client) => {
        setFormData(client);
        setIsEditing(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this client?")) return;
        try {
            await deleteClient(id);
            reloadClients();
        } catch (error) {
            console.error("Error deleting client", error);
        }
    };

    return (
        <div style={{animation: 'fadeIn 0.5s ease'}}>
            <div style={{ marginBottom: '2rem' }}>
                <h2>{t('cli_title')}</h2>
                <p style={{ color: 'var(--text-secondary)' }}>{t('cli_desc')}</p>
            </div>

            <div className="grid-3" style={{ gridTemplateColumns: '1fr 2fr' }}>
                <div className="glass-panel">
                    <h3 style={{ marginBottom: '1.5rem' }}>{isEditing ? t('cli_edit') : t('cli_add')}</h3>
                    <form onSubmit={handleSubmit}>
                        <input type="text" name="name" placeholder={t('cli_name')} value={formData.name} onChange={handleChange} required />
                        <input type="email" name="email" placeholder={t('cli_email')} value={formData.email} onChange={handleChange} required />
                        <input type="text" name="phone" placeholder={t('cli_phone')} value={formData.phone} onChange={handleChange} required />
                        
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                            <button type="submit" style={{ flex: 1 }}>{isEditing ? t('cli_update') : t('cli_save')}</button>
                            {isEditing && (
                                <button type="button" className="danger" onClick={() => {
                                    setIsEditing(false);
                                    setFormData({ id: '', name: '', email: '', phone: '' });
                                }}>{t('cli_cancel')}</button>
                            )}
                        </div>
                    </form>
                </div>

                <div className="glass-panel">
                    <h3 style={{ marginBottom: '1.5rem' }}>{t('cli_registry')}</h3>
                    <div style={{ overflowX: 'auto' }}>
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>{t('cli_name')}</th>
                                    <th>{t('cli_contact')}</th>
                                    <th>{t('cli_actions')}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {clients.map(c => (
                                    <tr key={c.id}>
                                        <td>#{c.id}</td>
                                        <td style={{ fontWeight: '600' }}>{c.name}</td>
                                        <td>
                                            <div>{c.email}</div>
                                            <small style={{ color: 'var(--text-secondary)' }}>{c.phone}</small>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button type="button" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={() => handleEdit(c)}>{t('cli_btn_edit')}</button>
                                                <button type="button" className="danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={() => handleDelete(c.id)}>{t('cli_btn_delete')}</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {clients.length === 0 && (
                                    <tr>
                                        <td colSpan="4" style={{ textAlign: 'center', opacity: 0.5, padding: '2rem' }}>{t('cli_no_found')}</td>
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

export default ClientManager;
