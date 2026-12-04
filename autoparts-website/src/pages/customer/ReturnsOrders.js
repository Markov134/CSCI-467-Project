/* AI USAGE DISCLAIMER
 * For the following stuff I generated with AI it only used it for error handling and to set up the api calling and a little bit with the UI.
 *
 * Citation: AI-Generated Code
 * Tool: Cline
 * Date: 12/4/2026
 * Prompt: Help me set up customer orders page for functionality.
 * Code Usage: Because our database was not set up until around december 2-3 which is extremely late into the semester and there was not enough time to learn how to do integration and error handling from scratch before the deadline. AI was used to speed up this process so we can so we can make the system work.
 */

import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from '../../Styles/Styles.module.css';
import Card from 'react-bootstrap/Card';
import ListGroup from 'react-bootstrap/ListGroup';
import Button from 'react-bootstrap/Button';
import { getTable } from '../../api';

function ReturnsOrders() {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        async function loadOrders() {
            const saved = localStorage.getItem('seas_user');
            if (!saved) {
                setLoading(false);
                setError('Please sign in to see your orders.');
                return;
            }

            let user;
            try {
                user = JSON.parse(saved);
            } catch (err) {
                setLoading(false);
                setError('Could not read your account.');
                return;
            }

            const userId = user.id;
            if (!userId) {
                setLoading(false);
                setError('No user id found. Please sign in again.');
                return;
            }

            try {
                const allOrders = await getTable('customer_order', { user_id: String(userId) });
                if (!Array.isArray(allOrders)) {
                    setLoading(false);
                    setError('Unexpected response from server.');
                    return;
                }

                const enriched = await Promise.all(allOrders.map(async (order) => {
                    let items = [];
                    try {
                        items = await getTable('order_item', { order_id: String(order.id) });
                    } catch (err) {
                        console.error(`Failed to load items for order ${order.id}:`, err);
                    }
                    return { ...order, items: Array.isArray(items) ? items : [] };
                }));

                enriched.sort((a, b) => {
                    const aTime = new Date(a.ordered_at).getTime();
                    const bTime = new Date(b.ordered_at).getTime();
                    return bTime - aTime;
                });

                setOrders(enriched);
            } catch (err) {
                setError(err.message || 'Could not load your orders.');
            } finally {
                setLoading(false);
            }
        }

        loadOrders();
    }, [navigate]);

    function formatDate(iso) {
        if (!iso) return '—';
        return new Date(iso).toLocaleDateString(undefined, {
            year: 'numeric', month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit',
        });
    }

    function orderTotal(order) {
        return Number(order.total || order.subtotal || 0);
    }

    function statusText(status) {
        return status.charAt(0).toUpperCase() + status.slice(1);
    }

    if (loading) {
        return (
            <div className={styles.background}>
                <header>
                    <Card>
                        <Card.Body>Your Orders</Card.Body>
                    </Card>
                </header>
                <main style={{ padding: '2rem', textAlign: 'center' }}>
                    <Card>Loading your orders...</Card>
                </main>
                <footer>
                    <Button as={Link} to="/customer" variant="info">Back to customer page</Button>
                </footer>
            </div>
        );
    }

    if (error) {
        return (
            <div className={styles.background}>
                <header>
                    <Card>
                        <Card.Body>Your Orders</Card.Body>
                    </Card>
                </header>
                <main style={{ padding: '2rem', textAlign: 'center' }}>
                    <Card variant="danger">
                        <Card.Body>{error}</Card.Body>
                    </Card>
                    <Button as={Link} to="/signin" variant="outline-info">Sign in</Button>
                </main>
                <footer>
                    <Button as={Link} to="/customer" variant="info">Back to customer page</Button>
                </footer>
            </div>
        );
    }

    return (
        <div className={styles.background}>
            <header>
                <Card>
                    <Card.Body>Your Orders</Card.Body>
                </Card>
            </header>
            <main style={{ overflowY: 'auto' }}>
                {orders.length === 0 ? (
                    <Card>
                        <Card.Body>
                            You haven't placed any orders yet. <br />
                            <Button as={Link} to="/customer" variant="primary">Start Shopping</Button>
                        </Card.Body>
                    </Card>
                ) : (
                    orders.map((order) => (
                        <ListGroup key={order.id} horizontal className="my-3">
                            <ListGroup.Item className="flex-grow-1">
                                <strong>Order #{order.id}</strong> - {statusText(order.status)}<br />
                                Ordered: {formatDate(order.ordered_at)}
                                {order.shipped_at && (
                                    <>
                                        <br />
                                        Shipped: {formatDate(order.shipped_at)}
                                    </>
                                )}
                            </ListGroup.Item>
                            <ListGroup.Item className="flex-grow-1">
                                <strong>{order.customer_name}</strong><br />
                                {order.email}
                            </ListGroup.Item>
                            <ListGroup.Item className="flex-grow-1">
                                {order.items.length > 0 ? (
                                    order.items.map((item) => (
                                        <div key={`${order.id}-${item.part_number}`}>
                                            {item.description} (Part #{item.part_number}) - ${Number(item.unit_price).toFixed(2)} x {item.quantity}
                                        </div>
                                    ))
                                ) : (
                                    'No items recorded.'
                                )}
                            </ListGroup.Item>
                            <ListGroup.Item className="flex-grow-1">
                                <strong>Total: ${orderTotal(order).toFixed(2)}</strong>
                            </ListGroup.Item>
                        </ListGroup>
                    ))
                )}
            </main>
            <footer>
                <Button as={Link} to="/customer" variant="info">Back to customer page</Button>
            </footer>
        </div>
    );
}

export default ReturnsOrders;