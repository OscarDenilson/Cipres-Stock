import React, { useEffect, useState } from 'react';
import { sendMessage, getMessages } from '../services/api';
import { useLanguage } from '../LanguageContext';
import { usePreload } from '../PreloadContext';

const Dashboard = () => {
    const { t } = useLanguage();
    const { 
        products, reloadProducts, 
        tickets, reloadTickets, 
        suppliers, reloadSuppliers, 
        clients, reloadClients, 
        admins, reloadAdmins,
        attendants, reloadAttendants,
        ingredients, reloadIngredients
    } = usePreload();

    const [selectedAccount, setSelectedAccount] = useState('');
    const [messageContent, setMessageContent] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);
    const [chatMessages, setChatMessages] = useState([]);
    const [myEmail, setMyEmail] = useState(() => localStorage.getItem('adminEmail') || 'oscar@gmail.com');

    useEffect(() => {
        const fetchMessages = async () => {
            try {
                const msgs = await getMessages(myEmail);
                setChatMessages(msgs);
            } catch (e) {
                console.error("Failed to load messages", e);
            }
        };
        fetchMessages();
        const interval = setInterval(fetchMessages, 5000);
        return () => clearInterval(interval);
    }, [myEmail]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!selectedAccount || (!messageContent && !selectedFile)) return;
        
        const formData = new FormData();
        formData.append('senderEmail', myEmail);
        formData.append('receiverEmail', selectedAccount);
        formData.append('content', messageContent);
        if (selectedFile) {
            formData.append('file', selectedFile);
        }
        
        try {
            await sendMessage(formData);
            setMessageContent('');
            setSelectedFile(null);
            // Refresh messages
            const msgs = await getMessages(myEmail);
            setChatMessages(msgs);
        } catch(error) {
            console.error("Error sending message", error);
        }
    };

    // Derive stats instantly from preloaded global states
    const stockValue = products.reduce((acc, p) => acc + (Number(p.price || 0) * Number(p.stockQuantity || 0)), 0);
    const gains = tickets.reduce((acc, t) => acc + Number(t.totalAmount || 0), 0);
    const bakersList = admins.filter(a => a.role === 'BAKER');
    const losses = ingredients.reduce((acc, ing) => acc + (Number(ing.unitCost || 0) * Number(ing.stockQuantity || 0)), 0);

    // Attendant metrics
    const totalAttendants = attendants.length;
    const onlineAttendants = attendants.filter(a => a.clockedIn === true).length;
    const offlineAttendants = attendants.filter(a => a.clockedIn !== true).length;

    // Populate chat accounts
    const allAccounts = [
        ...admins.map(a => ({ email: a.email, name: a.name, type: a.role })),
        ...clients.map(c => ({ email: c.email, name: c.name, type: 'CLIENT' }))
    ];
    const accounts = allAccounts.filter(a => a.email && a.email !== myEmail);

    useEffect(() => {
        // Background refresh to keep dashboard fresh
        Promise.all([
            reloadProducts(),
            reloadTickets(),
            reloadSuppliers(),
            reloadClients(),
            reloadAdmins(),
            reloadAttendants(),
            reloadIngredients()
        ]).catch(err => console.error("Error refreshing dashboard background", err));
    }, []);

    // User privilege checking
    const userRole = localStorage.getItem('adminRole');
    const isPrivileged = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';

    return (
        <div className="glass-panel" style={{animation: 'fadeIn 0.5s ease'}}>
            <h2>{t('dash_title')}</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>{t('dash_desc')}</p>
            
            <div className="grid-3">
                {/* 1. Estock Value */}
                {isPrivileged && (
                    <div className="glass-panel" style={{ background: 'rgba(56, 189, 248, 0.1)' }}>
                        <h3>{t('total_stock_value')}</h3>
                        <div style={{ fontSize: '3rem', fontWeight: '800', color: '#38bdf8' }}>
                            ${stockValue.toFixed(2)}
                        </div>
                    </div>
                )}

                {/* 2. Gains and Losses */}
                {isPrivileged && (
                    <div className="glass-panel" style={{ background: 'rgba(52, 211, 153, 0.1)' }}>
                        <h3>{t('dash_gains')} & {t('dash_losses')}</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', marginTop: '0.5rem' }}>
                            <div style={{ fontSize: '2rem', fontWeight: '800', color: '#34d399' }}>
                                +${gains.toFixed(2)}
                            </div>
                            <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#ef4444', marginTop: '0.2rem' }}>
                                -${losses.toFixed(2)}
                            </div>
                        </div>
                    </div>
                )}

                {/* 3. Total Tickets */}
                <div className="glass-panel" style={{ background: 'rgba(168, 85, 247, 0.1)' }}>
                    <h3>{t('total_tickets')}</h3>
                    <div style={{ fontSize: '3rem', fontWeight: '800', color: '#a855f7' }}>
                        {tickets.length}
                    </div>
                </div>
                
                {/* 4. Total Products */}
                <div className="glass-panel" style={{ background: 'rgba(245, 158, 11, 0.1)' }}>
                    <h3>{t('total_products')}</h3>
                    <div style={{ fontSize: '3rem', fontWeight: '800', color: '#f59e0b' }}>
                        {products.length}
                    </div>
                </div>

                {/* 5. Total Suppliers */}
                <div className="glass-panel" style={{ background: 'rgba(52, 211, 153, 0.1)', border: '1px solid rgba(52, 211, 153, 0.2)' }}>
                    <h3>{t('total_suppliers')}</h3>
                    <div style={{ fontSize: '3rem', fontWeight: '800', color: '#34d399' }}>
                        {suppliers.length}
                    </div>
                </div>

                {/* Total Clients */}
                <div className="glass-panel" style={{ background: 'rgba(59, 130, 246, 0.1)' }}>
                    <h3>{t('total_clients')}</h3>
                    <div style={{ fontSize: '3rem', fontWeight: '800', color: '#3b82f6' }}>
                        {clients.length}
                    </div>
                </div>

                {/* 6. Total Bakers */}
                <div className="glass-panel" style={{ background: 'rgba(239, 68, 68, 0.1)' }}>
                    <h3>{t('total_bakers')}</h3>
                    <div style={{ fontSize: '3rem', fontWeight: '800', color: '#ef4444' }}>
                        {bakersList.length}
                    </div>
                </div>

                {/* 7. Total Attendants (Online & Offline) */}
                <div className="glass-panel" style={{ background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
                    <h3>{t('total_attendants') || 'Total Attendants'}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.5rem' }}>
                        <div style={{ fontSize: '3rem', fontWeight: '800', color: '#6366f1' }}>
                            {totalAttendants}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', textAlign: 'right', fontSize: '0.9rem', fontWeight: '600' }}>
                            <span style={{ color: '#34d399', background: 'rgba(52, 211, 153, 0.1)', padding: '2px 8px', borderRadius: '6px' }}>
                                🟢 {onlineAttendants} {t('status_online') || 'Online'}
                            </span>
                            <span style={{ color: '#ef4444', background: 'rgba(239, 68, 68, 0.1)', padding: '2px 8px', borderRadius: '6px' }}>
                                🔴 {offlineAttendants} {t('status_offline') || 'Offline'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Chat Section */}
            <div className="glass-panel" style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem', background: 'var(--panel-bg)', border: '1px solid var(--panel-border)', boxShadow: '0 8px 32px 0 var(--shadow-color)' }}>
                <h3 style={{ fontSize: '1.5rem', fontWeight: '800' }}>{t('msg_title') || 'Messenger'}</h3>
                
                {/* Send a Message Box Form (Expanded Full Width) */}
                <form onSubmit={handleSendMessage} style={{ 
                    width: '100%', 
                    display: 'flex', 
                    flexDirection: 'column', 
                    gap: '1.25rem', 
                    background: 'rgba(0,0,0,0.08)', 
                    padding: '1.5rem', 
                    borderRadius: '16px',
                    border: '1px solid var(--panel-border)'
                }}>
                    <div>
                        <h4 style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '1rem', fontWeight: '800' }}>{t('msg_recipient') || 'Select Recipient'}</h4>
                        <div style={{ 
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                            gap: '0.6rem', 
                            maxHeight: '180px', 
                            overflowY: 'auto', 
                            paddingRight: '6px', 
                            marginTop: '0.6rem' 
                        }}>
                            {accounts.map(acc => {
                                const isSelected = selectedAccount === acc.email;
                                const initial = acc.name ? acc.name.charAt(0).toUpperCase() : 'U';
                                return (
                                    <div 
                                        key={acc.email}
                                        onClick={() => setSelectedAccount(acc.email)}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.75rem',
                                            padding: '0.6rem 0.85rem',
                                            borderRadius: '10px',
                                            cursor: 'pointer',
                                            background: isSelected ? 'var(--accent-color)' : 'rgba(255, 255, 255, 0.03)',
                                            color: isSelected ? 'var(--btn-text)' : 'var(--text-primary)',
                                            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                            border: '1px solid',
                                            borderColor: isSelected ? 'var(--accent-color)' : 'var(--panel-border)',
                                            boxShadow: isSelected ? '0 4px 10px rgba(0,0,0,0.15)' : 'none'
                                        }}
                                    >
                                        <div style={{
                                            width: '32px',
                                            height: '32px',
                                            borderRadius: '50%',
                                            background: isSelected ? 'rgba(255, 255, 255, 0.25)' : 'var(--accent-color)',
                                            color: isSelected ? 'var(--accent-color)' : 'var(--btn-text)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontWeight: '800',
                                            fontSize: '0.9rem'
                                        }}>
                                            {initial}
                                        </div>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ fontWeight: '600', fontSize: '0.88rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{acc.name}</div>
                                            <div style={{ fontSize: '0.75rem', opacity: isSelected ? 0.9 : 0.6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{acc.email}</div>
                                        </div>
                                        <span style={{
                                            fontSize: '0.68rem',
                                            fontWeight: '800',
                                            padding: '2px 8px',
                                            borderRadius: '4px',
                                            background: isSelected ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.15)',
                                            color: isSelected ? 'var(--btn-text)' : 'var(--text-secondary)'
                                        }}>
                                            {acc.type}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                    
                    <textarea 
                        value={messageContent}
                        onChange={(e) => setMessageContent(e.target.value)}
                        placeholder={t('msg_placeholder') || "Type your message here..."}
                        className="input-field"
                        style={{ 
                            width: '100%',
                            minHeight: '120px',
                            borderRadius: '12px',
                            padding: '1rem',
                            fontSize: '0.95rem',
                            lineHeight: '1.5',
                            border: '1px solid var(--input-border)',
                            background: 'var(--input-bg)',
                            color: 'var(--text-primary)',
                            transition: 'all 0.2s ease',
                            outline: 'none',
                            resize: 'vertical'
                        }}
                    />
                    
                    <div style={{ 
                        background: 'rgba(255,255,255,0.02)', 
                        border: '1px dashed var(--panel-border)', 
                        padding: '0.8rem 1rem', 
                        borderRadius: '10px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.3rem'
                    }}>
                        <label style={{ fontSize: '0.82rem', fontWeight: '600', color: 'var(--text-secondary)' }}>{t('msg_attach') || 'Attach Photo or File'}</label>
                        <input 
                            type="file" 
                            onChange={(e) => setSelectedFile(e.target.files[0])}
                            style={{ 
                                fontSize: '0.8rem', 
                                width: '100%', 
                                color: 'var(--text-primary)',
                                cursor: 'pointer'
                            }}
                        />
                    </div>
                    
                    <button 
                        type="submit" 
                        className="action-btn" 
                        disabled={!selectedAccount}
                        style={{ 
                            background: selectedAccount ? 'var(--accent-color)' : 'var(--btn-disabled-bg)', 
                            color: selectedAccount ? 'var(--btn-text)' : 'var(--btn-disabled-text)', 
                            display: 'flex', 
                            justifyContent: 'center', 
                            alignItems: 'center', 
                            gap: '0.6rem', 
                            padding: '0.9rem',
                            borderRadius: '12px',
                            border: 'none',
                            fontSize: '1rem',
                            fontWeight: '800',
                            cursor: selectedAccount ? 'pointer' : 'not-allowed',
                            boxShadow: selectedAccount ? '0 4px 16px var(--shadow-color)' : 'none',
                            transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
                        }}
                    >
                        <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
                        {t('msg_send') || 'Send Message'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Dashboard;
