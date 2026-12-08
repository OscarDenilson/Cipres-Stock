import React, { useState, useEffect } from 'react';
import { getAdmins, createAdmin, updateAdmin, deleteAdmin, loginAdmin, getAttendants, updateAttendant, getSuppliers, updateSupplier } from '../services/api';
import { useLanguage } from '../LanguageContext';

import { usePreload } from '../PreloadContext';

const AdminManager = ({ isAuthenticated, setIsAuthenticated }) => {
    const { t } = useLanguage();
    const { admins, reloadAdmins } = usePreload();
    const [loginForm, setLoginForm] = useState({ email: '', password: '' });
    const [loginError, setLoginError] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    // CRUD State
    const [formData, setFormData] = useState({ id: '', name: '', email: '', password: '', role: 'ADMIN' });
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        if (isAuthenticated) {
            reloadAdmins();
        } else {
            // Reset all form states on logout to ensure inputs are cleared and writable
            setLoginForm({ email: '', password: '' });
            setLoginError('');
            setFormData({ id: '', name: '', email: '', password: '', role: 'ADMIN' });
            setIsEditing(false);
            setShowPassword(false);
        }
    }, [isAuthenticated]);

    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        setLoginError('');
        try {
            const admin = await loginAdmin(loginForm);
            if (admin && admin.id) {
                localStorage.setItem('adminId', admin.id);
                localStorage.setItem('adminName', admin.name);
                localStorage.setItem('adminEmail', admin.email);
                localStorage.setItem('adminRole', admin.role);
                setIsAuthenticated(true);
                
                // Automatic clock in for attendants
                if (admin.role === 'ATTENDANT') {
                    try {
                        const attendantsList = await getAttendants();
                        const matchedAttendant = attendantsList.find(a => a.email === admin.email);
                        if (matchedAttendant) {
                            await updateAttendant(matchedAttendant.id, {
                                ...matchedAttendant,
                                clockedIn: true
                            });
                        }
                    } catch (err) {
                        console.error("Error automatic clock-in", err);
                    }
                }

                // Automatic clock in for bakers
                if (admin.role === 'BAKER') {
                    try {
                        await updateAdmin(admin.id, {
                            ...admin,
                            clockedIn: true
                        });
                    } catch (err) {
                        console.error("Error automatic baker clock-in", err);
                    }
                }

                // Automatic clock in for suppliers
                if (admin.role === 'SUPPLIER') {
                    try {
                        const suppliersList = await getSuppliers();
                        const matchedSupplier = suppliersList.find(s => s.contactEmail === admin.email);
                        if (matchedSupplier) {
                            await updateSupplier(matchedSupplier.id, {
                                ...matchedSupplier,
                                clockedIn: true
                            });
                        }
                    } catch (err) {
                        console.error("Error automatic supplier clock-in", err);
                    }
                }
            }
        } catch (error) {
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                setLoginError(t('adm_login_invalid'));
            } else if (error.request) {
                // The request was made but no response was received
                setLoginError(t('adm_login_server_err'));
            } else {
                setLoginError(t('adm_login_err'));
            }
        }
    };

    const handleLoginChange = (e) => {
        setLoginForm({ ...loginForm, [e.target.name]: e.target.value });
    };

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
            setFormData({ id: '', name: '', email: '', password: '', role: 'ADMIN' });
            setIsEditing(false);
            reloadAdmins();
        } catch (error) {
            console.error("Error saving admin", error);
        }
    };

    const handleEdit = (admin) => {
        setFormData({ ...admin, password: '' }); // Don't populate password hash
        setIsEditing(true);
    };

    const handleDelete = async (id) => {
        try {
            await deleteAdmin(id);
            reloadAdmins();
        } catch (error) {
            console.error("Error deleting admin", error);
        }
    };

    if (!isAuthenticated) {
        return (
            <div style={{ maxWidth: '400px', margin: '4rem auto' }}>
                <div className="glass-panel">
                    <h2 style={{ 
                        marginBottom: '1.8rem', 
                        textAlign: 'center', 
                        fontSize: '2.5rem', 
                        fontWeight: '800',
                        background: 'var(--logo-gradient)',
                        WebkitBackgroundClip: 'text',
                        backgroundClip: 'text',
                        WebkitTextFillColor: 'transparent'
                    }}>{t('adm_login_title')}</h2>
                    {loginError && <p style={{ color: 'var(--danger)', marginBottom: '1rem', textAlign: 'center' }}>{loginError}</p>}
                    <form onSubmit={handleLoginSubmit}>
                        <input
                            type="email"
                            name="email"
                            placeholder={t('adm_email')}
                            value={loginForm.email}
                            onChange={handleLoginChange}
                            required
                        />
                        <div style={{ position: 'relative', marginBottom: '1rem' }}>
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder={t('adm_pass')}
                                value={loginForm.password}
                                onChange={handleLoginChange}
                                required
                                style={{ paddingRight: '2.75rem', marginBottom: 0 }}
                            />
                            <span
                                role="button"
                                onClick={() => setShowPassword(!showPassword)}
                                style={{
                                    position: 'absolute',
                                    right: '12px',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    cursor: 'pointer',
                                    color: 'var(--text-secondary)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    width: '24px',
                                    height: '24px',
                                    transition: 'color 0.2s ease'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--accent-color)'}
                                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
                            >
                                {showPassword ? (
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                                        <line x1="1" y1="1" x2="23" y2="23"></line>
                                    </svg>
                                ) : (
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                        <circle cx="12" cy="12" r="3"></circle>
                                    </svg>
                                )}
                            </span>
                        </div>
                        <button type="submit" style={{ width: '100%', marginTop: '1rem' }}>{t('adm_btn_login')}</button>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2>{t('adm_title')}</h2>
                <button className="danger" onClick={() => {
                    localStorage.removeItem('adminId');
                    localStorage.removeItem('adminName');
                    localStorage.removeItem('adminEmail');
                    localStorage.removeItem('adminRole');
                    setIsAuthenticated(false);
                }}>{t('adm_logout')}</button>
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
                        <select name="role" value={formData.role} onChange={handleChange}>
                            <option value="ADMIN">ADMIN</option>
                            {localStorage.getItem('adminRole') === 'SUPER_ADMIN' && (
                                <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                            )}
                            <option value="BAKER">BAKER</option>
                            <option value="SUPPLIER">SUPPLIER</option>
                            <option value="ATTENDANT">ATTENDANT</option>
                        </select>
                        
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                            <button type="submit" style={{ flex: 1 }}>{isEditing ? t('adm_update') : t('adm_save')}</button>
                            {isEditing && (
                                <button type="button" className="danger" onClick={() => {
                                    setIsEditing(false);
                                    setFormData({ id: '', name: '', email: '', password: '', role: 'ADMIN' });
                                }}>{t('adm_cancel')}</button>
                            )}
                        </div>
                    </form>
                </div>

                <div className="glass-panel">
                    <h3 style={{ marginBottom: '1.5rem' }}>{t('adm_roster')}</h3>
                    <div style={{ overflowX: 'auto' }}>
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>{t('adm_name')}</th>
                                    <th>{t('adm_email')}</th>
                                    <th>{t('adm_role')}</th>
                                    <th>{t('adm_actions')}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {admins.map(admin => (
                                    <tr key={admin.id}>
                                        <td>#{admin.id}</td>
                                        <td style={{ fontWeight: '600' }}>{admin.name}</td>
                                        <td>{admin.email}</td>
                                        <td><span style={{ fontSize: '0.85rem', padding: '4px 8px', borderRadius: '4px', background: 'var(--panel-border)', border: '1px solid var(--panel-border)'}}>{admin.role}</span></td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                {(admin.role !== 'SUPER_ADMIN' || localStorage.getItem('adminRole') === 'SUPER_ADMIN') && (
                                                    <>
                                                        <button style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={() => handleEdit(admin)}>{t('adm_btn_edit')}</button>
                                                        <button className="danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={() => handleDelete(admin.id)}>{t('adm_btn_delete')}</button>
                                                    </>
                                                )}
                                                {admin.role === 'SUPER_ADMIN' && localStorage.getItem('adminRole') !== 'SUPER_ADMIN' && (
                                                    <span style={{ fontSize: '0.75rem', opacity: 0.6, fontStyle: 'italic' }}>{t('adm_restricted')}</span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {admins.length === 0 && (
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

export default AdminManager;
