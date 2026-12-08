import React, { useEffect } from 'react';
import { useLanguage } from '../LanguageContext';
import { usePreload } from '../PreloadContext';

const TicketLedger = () => {
    const { t } = useLanguage();
    const { tickets, reloadTickets } = usePreload();

    useEffect(() => {
        reloadTickets();
    }, []);

    // Sort by issueDate descending
    const sortedTickets = [...tickets].sort((a, b) => new Date(b.issueDate) - new Date(a.issueDate));

    return (
        <div style={{animation: 'fadeIn 0.5s ease'}}>
            <div style={{ marginBottom: '2rem' }}>
                <h2>{t('tkt_title')}</h2>
                <p style={{ color: 'var(--text-secondary)' }}>{t('tkt_desc')}</p>
            </div>

            <div className="glass-panel">
                <h3 style={{ marginBottom: '1.5rem' }}>{t('tkt_history')}</h3>
                <div style={{ overflowX: 'auto' }}>
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>{t('tkt_date')}</th>
                                <th>{t('tkt_client')}</th>
                                <th>{t('tkt_attendant')}</th>
                                <th>{t('tkt_items')}</th>
                                <th>{t('tkt_total')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sortedTickets.map(ticket => (
                                <tr key={ticket.id}>
                                    <td style={{ fontWeight: 'bold' }}>#{ticket.id}</td>
                                    <td>{new Date(ticket.issueDate).toLocaleString()}</td>
                                    <td>
                                        {ticket.client ? (
                                            <div>
                                                <strong>{ticket.client.name}</strong><br/>
                                                <small style={{ color: 'var(--text-secondary)' }}>{ticket.client.email}</small>
                                            </div>
                                        ) : (
                                            <span style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>{t('tkt_anonymous')}</span>
                                        )}
                                    </td>
                                    <td>
                                        {ticket.creatorName ? (
                                            <strong>{ticket.creatorName}</strong>
                                        ) : (
                                            <span style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>--</span>
                                        )}
                                    </td>
                                    <td>
                                        <div style={{ maxHeight: '100px', overflowY: 'auto' }}>
                                            {ticket.items && ticket.items.map(item => (
                                                <div key={item.id} style={{ fontSize: '0.85rem' }}>
                                                    {item.quantity}x {item.product ? item.product.name : t('tkt_unknown_prod')} 
                                                    <span style={{ color: 'var(--text-secondary)', marginLeft: '8px' }}>
                                                        (${Number(item.subTotal).toFixed(2)})
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </td>
                                    <td style={{ fontWeight: 'bold', color: 'var(--accent-color)' }}>
                                        ${Number(ticket.totalAmount).toFixed(2)}
                                    </td>
                                </tr>
                            ))}
                            {tickets.length === 0 && (
                                <tr>
                                    <td colSpan="6" style={{ textAlign: 'center', opacity: 0.5, padding: '2rem' }}>{t('tkt_no_found')}</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default TicketLedger;
