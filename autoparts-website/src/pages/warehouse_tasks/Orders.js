import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getTable } from '../../api';
import SimpleButton from '../../components/SimpleButton';
import styles from '../../Styles/Styles.module.css';
import Table from 'react-bootstrap/Table';

function Orders() {
    const [status, setStatus] = useState('authorized'); 
    const [orders, setOrders] = useState([]);
    const [itemCounts, setItemCounts] = useState({});   
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const shipped = useLocation().state?.shipped;

    useEffect(() => {
        setLoading(true);
        setError('');
        getTable('customer_order', { status })
            .then((rows) => setOrders(rows.sort((a, b) => new Date(a.ordered_at) - new Date(b.ordered_at))))
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [status]);

    useEffect(() => {
        getTable('order_item')
            .then((items) => {
                const counts = {};
                for (const item of items) {
                    counts[item.order_id] = (counts[item.order_id] || 0) + item.quantity;
                }
                setItemCounts(counts);
            })
            .catch(() => {}); 
    }, []);

    return (
        <div>
            <h2>Orders</h2>

            {shipped && (
                <div className={styles.notice}>
                    {shipped.emailError ? (
                        <>Order #{shipped.orderId} shipped, but the shipping email could not be sent: {shipped.emailError}</>
                    ) : (
                        <>
                            Order #{shipped.orderId} shipped. Shipping email sent to {shipped.email}.
                            {shipped.previewUrl && (
                                <>
                                    {' '}
                                    <a href={shipped.previewUrl} target="_blank" rel="noreferrer">View email</a>
                                </>
                            )}
                        </>
                    )}
                </div>
            )}

            <div className={styles.NavLinks}>
                <SimpleButton label="To Pack" onClick={() => setStatus('authorized')} />
                <SimpleButton label="Shipped" onClick={() => setStatus('shipped')} />
            </div>

            {loading && <p>Loading orders...</p>}
            {error && <p>Error: {error}</p>}
            {!loading && !error && orders.length === 0 && <p>No orders here.</p>}

            {!loading && !error && orders.length > 0 && (
                <Table className={styles.orderTable}>
                    <thead>
                        <tr>
                            <th>Order #</th>
                            <th>Customer</th>
                            <th>Ship To</th>
                            <th>Ordered</th>
                            <th>Items</th>
                            <th>Weight (lbs)</th>
                            {status === 'shipped' && <th>Shipped</th>}
                            {status === 'authorized' && <th></th>}
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map((order) => (
                            <tr key={order.id}>
                                <td>{order.id}</td>
                                <td>{order.customer_name}</td>
                                <td>{order.city}, {order.state}</td>
                                <td>{new Date(order.ordered_at).toLocaleDateString()}</td>
                                <td>{itemCounts[order.id] ?? '...'}</td>
                                <td>{Number(order.total_weight).toFixed(2)}</td>
                                {status === 'shipped' && (
                                    <td>{new Date(order.shipped_at).toLocaleDateString()}</td>
                                )}
                                {status === 'authorized' && (
                                    <td>
                                        <SimpleButton
                                            label="Pack"
                                            onClick={() => navigate(`/warehouse/workstation/packitem?order=${order.id}`)}
                                        />
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </Table>
            )}
        </div>
    );
}

export default Orders;
