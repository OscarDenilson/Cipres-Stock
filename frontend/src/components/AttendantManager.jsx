import React, { useState, useEffect } from 'react';
import { createAttendant, updateAttendant, deleteAttendant } from '../services/api';
import { useLanguage } from '../LanguageContext';
import { usePreload } from '../PreloadContext';

const AttendantManager = () => {
    const { t } = useLanguage();
    const { attendants, reloadAttendants } = usePreload();
    const [formData, setFormData] = useState({ name: '', email: '', schedule: '', terminalNumber: '' });
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        reloadAttendants();
    }, []);



    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await updateAttendant(editingId, formData);
            } else {
                await createAttendant(formData);
            }
            setFormData({ name: '', email: '', schedule: '', terminalNumber: '' });
            setEditingId(null);
            reloadAttendants();
        } catch (error) {
            console.error("Error saving attendant", error);
        }
    };

    const handleEdit = (attendant) => {
        setFormData({ 
            name: attendant.name, 
            email: attendant.email, 
            schedule: attendant.schedule || '', 
            terminalNumber: attendant.terminalNumber || '' 
        });
        setEditingId(attendant.id);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure?')) {
            try {
                await deleteAttendant(id);
                reloadAttendants();
            } catch (error) {
                console.error("Error deleting attendant", error);
            }
        }
    };

    return (
        <div style={{animation: 'fadeIn 0.5s ease'}}>
            <div style={{ marginBottom: '2rem' }}>
                <h2>{t('att_title')}</h2>
                <p style={{ color: 'var(--text-secondary)' }}>{t('att_desc')}</p>
            </div>

            <div className="grid-2">
                <div className="glass-panel">
                    <h3>{editingId ? t('att_edit') : t('att_add')}</h3>
                    <form onSubmit={handleSubmit} style={{ marginTop: '1.5rem' }}>
                        <div className="form-group">
                            <label>{t('att_name')}</label>
                            <input 
                                type="text" 
                                value={formData.name} 
                                onChange={e => setFormData({...formData, name: e.target.value})} 
                                required 
                            />
                        </div>
                        <div className="form-group">
                            <label>{t('att_email')}</label>
                            <input 
                                type="email" 
                                value={formData.email} 
                                onChange={e => setFormData({...formData, email: e.target.value})} 
                                required 
                            />
                        </div>
                        <div className="form-group">
                            <label>{t('att_schedule')}</label>
                            <input 
                                type="text" 
                                value={formData.schedule} 
                                onChange={e => setFormData({...formData, schedule: e.target.value})} 
                                placeholder="e.g. 8:00 AM - 4:00 PM"
                            />
                        </div>
                        <div className="form-group">
                            <label>{t('att_terminal')}</label>
                            <input 
                                type="text" 
                                value={formData.terminalNumber} 
                                onChange={e => setFormData({...formData, terminalNumber: e.target.value})} 
                                placeholder="e.g. T-01"
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                            <button type="submit" style={{ flex: 1 }}>
                                {editingId ? t('att_update') : t('att_save')}
                            </button>
                            {editingId && (
                                <button type="button" className="secondary" onClick={() => { setEditingId(null); setFormData({name:'', email:'', schedule:'', terminalNumber:''}); }}>
                                    {t('att_cancel')}
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                <div className="glass-panel">
                    <h3>{t('att_list')}</h3>
                    <div style={{ marginTop: '1.5rem', maxHeight: '500px', overflowY: 'auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem', padding: '0.5rem' }}>
                        {attendants.map(att => (
                            <div key={att.id} className="glass-panel" style={{ display: 'flex', flexDirection: 'column', padding: '1rem', border: '1px solid var(--panel-border)' }}>
                                <div style={{ flex: 1 }}>
                                    <h4 style={{ margin: '0 0 0.5rem 0' }}>{att.name}</h4>
                                    <small style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '0.2rem' }}>{att.email}</small>
                                    <small style={{ color: 'var(--accent-color)', display: 'block', marginBottom: '0.2rem' }}>{t('att_terminal')}: {att.terminalNumber || 'N/A'}</small>
                                    <small style={{ color: 'var(--text-secondary)', display: 'block' }}>{t('att_schedule')}: {att.schedule || '--'}</small>
                                    <div style={{ marginTop: '1rem', marginBottom: '1rem', fontSize: '0.85rem', padding: '0.5rem', background: 'rgba(0,0,0,0.1)', borderRadius: '4px' }}>
                                        {att.clockedIn ? (
                                            <span style={{ fontWeight: '600' }}>{t('att_active')}</span>
                                        ) : (
                                            <span style={{ color: 'var(--text-secondary)' }}>
                                                {att.lastLogout ? `${t('att_logged_out')} ${new Date(att.lastLogout).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : '--'}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: 'auto' }}>
                                    <button className="secondary" style={{ padding: '0.4rem 0.8rem', flex: 1 }} onClick={() => handleEdit(att)}>{t('att_btn_edit')}</button>
                                    <button className="danger" style={{ padding: '0.4rem 0.8rem', flex: 1 }} onClick={() => handleDelete(att.id)}>{t('att_btn_delete')}</button>
                                </div>
                            </div>
                        ))}
                        {attendants.length === 0 && <p style={{ textAlign: 'center', opacity: 0.5, padding: '2rem' }}>{t('att_no_found')}</p>}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AttendantManager;
