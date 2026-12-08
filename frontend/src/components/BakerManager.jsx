import React, { useState, useEffect } from 'react';
import { createAdmin, updateAdmin, deleteAdmin } from '../services/api';
import { useLanguage } from '../LanguageContext';
import { usePreload } from '../PreloadContext';

const BakerManager = () => {
    const { t } = useLanguage();
    const { admins, reloadAdmins } = usePreload();
    const bakers = admins.filter(admin => admin.role === 'BAKER');
    const [formData, setFormData] = useState({ id: '', name: '', email: '', password: '', role: 'BAKER' });
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        reloadAdmins();
    }, []);



    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditing) {
                await updateAdmin(formData.id, formData);
            } else {
                await createAdmin(formData);
            }
            setFormData({ id: '', name: '', email: '', password: '', role: 'BAKER' });
            setIsEditing(false);
            reloadAdmins();
        } catch (error) {
            console.error("Error saving baker", error);
        }
    };

    const handleEdit = (baker) => {
        setFormData({ ...baker, password: '' });
        setIsEditing(true);
    };

    const handleDelete = async (id) => {
        try {
            await deleteAdmin(id);
            reloadAdmins();
        } catch (error) {
            console.error("Error deleting baker", error);
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2>{t('nav_bakers') || "Bakers"}</h2>
            </div>

            <div className="grid-3" style={{ gridTemplateColumns: '1fr 2fr' }}>
                <div className="glass-panel">
                    <h3 style={{ marginBottom: '1.5rem' }}>{isEditing ? t('adm_edit') : t('adm_add')}</h3>
                    <form onSubmit={handleSubmit}>
                        <input
                            type="text"
                            name="name"
                            placeholder={t('adm_name')}
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                        <input
                            type="email"
                            name="email"
                            placeholder={t('adm_email_addr')}
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                        <input
                            type="password"
                            name="password"
                            placeholder={isEditing ? t('adm_pass_ph') : t('adm_pass')}
                            value={formData.password}
                            onChange={handleChange}
                            required={!isEditing}
                        />
                        
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                            <button type="submit" style={{ flex: 1 }}>{isEditing ? t('adm_update') : t('adm_save')}</button>
                            {isEditing && (
                                <button type="button" className="danger" onClick={() => {
                                    setIsEditing(false);
                                    setFormData({ id: '', name: '', email: '', password: '', role: 'BAKER' });
                                }}>{t('adm_cancel')}</button>
                            )}
                        </div>
                    </form>
                </div>

                <div className="glass-panel">
                    <h3 style={{ marginBottom: '1.5rem' }}>Bakers Roster</h3>
                    <div style={{ overflowX: 'auto' }}>
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>{t('adm_name')}</th>
                                    <th>{t('adm_email')}</th>
                                    <th>Status</th>
                                    <th>{t('adm_actions')}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {bakers.map(baker => (
                                    <tr key={baker.id}>
                                        <td>#{baker.id}</td>
                                        <td style={{ fontWeight: '600' }}>{baker.name}</td>
                                        <td>{baker.email}</td>
                                        <td>
                                            {baker.clockedIn ? (
                                                <span style={{ fontWeight: '600' }}>{t('att_active')}</span>
                                            ) : (
                                                <span style={{ color: 'var(--text-secondary)' }}>
                                                    {baker.lastLogout ? `${t('att_logged_out')} ${new Date(baker.lastLogout).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : '--'}
                                                </span>
                                            )}
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={() => handleEdit(baker)}>{t('adm_btn_edit')}</button>
                                                <button className="danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={() => handleDelete(baker.id)}>{t('adm_btn_delete')}</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {bakers.length === 0 && (
                                    <tr>
                                        <td colSpan="5" style={{ textAlign: 'center', opacity: 0.5, padding: '2rem' }}>{t('adm_no_found')}</td>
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

export default BakerManager;
