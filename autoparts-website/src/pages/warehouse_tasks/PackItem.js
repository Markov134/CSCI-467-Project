import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Form from 'react-bootstrap/Form';
import Table from 'react-bootstrap/Table';
import { getTable, updateRows, sendOrderEmail } from '../../api';
import styles from '../../Styles/Styles.module.css';
import FormFillQuestion from '../../components/FormFillQuestion';
import SimpleButton from '../../components/SimpleButton';

function PackItem() {
    const [searchParams, setSearchParams] = useSearchParams();
    const orderId = searchParams.get('order');
    const navigate = useNavigate();

    const [input, setInput] = useState(orderId ?? '');
    const [order, setOrder] = useState(null);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [picked, setPicked] = useState({});
    const [printDoc, setPrintDoc] = useState(null);
    const [shipping, setShipping] = useState(false);

    useEffect(() => {
        setInput(orderId ?? '');
    }, [orderId]);

    useEffect(() => {
        setOrder(null);
        setItems([]);
        setPicked({});
        setError('');
        if (!orderId) return;

        let cancelled = false;
        setLoading(true);
        Promise.all([
            getTable('customer_order', { id: orderId }),
            getTable('order_item', { order_id: orderId }),
        ])
            .then(([orders, orderItems]) => {
                if (cancelled) return;
                if (orders.length === 0) {
                    setError(`Order #${orderId} was not found.`);
                    return;
                }
                setOrder(orders[0]);
                setItems(orderItems);
            })
            .catch((err) => !cancelled && setError(err.message))
            .finally(() => !cancelled && setLoading(false));

        return () => {
            cancelled = true;
        };
    }, [orderId]);

    useEffect(() => {
        if (!printDoc) return;
        window.print();
        setPrintDoc(null);
    }, [printDoc]);

    function handleSubmit(e) {
        e.preventDefault();
        if (input) setSearchParams({ order: input });
    }

    function togglePicked(partNumber) {
        setPicked((prev) => ({ ...prev, [partNumber]: !prev[partNumber] }));
    }

    async function markShipped() {
        setShipping(true);
        setError('');
        try {
            await updateRows('customer_order', { id: order.id }, {
                status: 'shipped',
                shipped_at: new Date().toISOString(),
            });
            const shipped = { orderId: order.id, email: order.email };
            try {
                const result = await sendOrderEmail(order.id, 'shipped');
                shipped.previewUrl = result.previewUrl;
            } catch (emailErr) {
                shipped.emailError = emailErr.message;
            }
            navigate('/warehouse/workstation/orders', { state: { shipped } });
        } catch (err) {
            setError(err.message);
        } finally {
            setShipping(false);
        }
    }

    const alreadyShipped = order?.status === 'shipped';
    const allPicked = items.length > 0 && items.every((item) => picked[item.part_number]);
    const canPrint = allPicked || alreadyShipped;

    return (
        <div>
            <div className={styles.noPrint}>
                <h2>Pack an Order</h2>

                <Form className={styles.questionList} onSubmit={handleSubmit}>
                    <FormFillQuestion
                        question="Order Number?"
                        type="number"
                        id="orderNumber"
                        name="orderNumber"
                        placeholder="Enter order number"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        required
                    />
                    <SimpleButton label="Look Up" type="submit" />
                </Form>

                {loading && <p>Loading order...</p>}
                {error && <p>Error: {error}</p>}

                {order && (
                    <div className={styles.packingList}>
                        <h3>Order #{order.id}: {order.customer_name}</h3>
                        {alreadyShipped && <p><strong>This order has already shipped.</strong></p>}

                        <SimpleButton label="Print Packing List" onClick={() => setPrintDoc('packing')} />

                        <Table bordered>
                            <thead>
                                <tr>
                                    <th>Picked</th>
                                    <th>Part #</th>
                                    <th>Description</th>
                                    <th>Qty</th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.map((item) => (
                                    <tr key={item.part_number}>
                                        <td>
                                            <Form.Check
                                                type="checkbox"
                                                checked={alreadyShipped || !!picked[item.part_number]}
                                                disabled={alreadyShipped}
                                                onChange={() => togglePicked(item.part_number)}
                                            />
                                        </td>
                                        <td>{item.part_number}</td>
                                        <td>{item.description}</td>
                                        <td>{item.quantity}</td>
                                    </tr>
                                ))}
                                {items.length === 0 && (
                                    <tr>
                                        <td colSpan={4}>This order has no items.</td>
                                    </tr>
                                )}
                            </tbody>
                        </Table>

                        {!canPrint && <p>Check off every item to print the invoice and shipping label.</p>}

                        <SimpleButton label="Print Invoice" disabled={!canPrint} onClick={() => setPrintDoc('invoice')} />
                        <SimpleButton label="Print Shipping Label" disabled={!canPrint} onClick={() => setPrintDoc('label')} />
                        {!alreadyShipped && (
                            <SimpleButton
                                label={shipping ? 'Saving...' : 'Mark as Shipped'}
                                disabled={!allPicked || shipping}
                                onClick={markShipped}
                            />
                        )}
                    </div>
                )}
            </div>

            {order && printDoc === 'packing' && (
                <div className={`${styles.printOnly} ${styles.packingList}`}>
                    <h3>Packing List: Order #{order.id}</h3>
                    <p>Ordered: {new Date(order.ordered_at).toLocaleDateString()}</p>
                    <p>
                        <strong>Ship To</strong><br />
                        {order.customer_name}<br />
                        {order.street}<br />
                        {order.city}, {order.state} {order.zip}
                    </p>
                    <Table bordered>
                        <thead>
                            <tr><th>Picked</th><th>Part #</th><th>Description</th><th>Qty</th></tr>
                        </thead>
                        <tbody>
                            {items.map((item) => (
                                <tr key={item.part_number}>
                                    <td>☐</td>
                                    <td>{item.part_number}</td>
                                    <td>{item.description}</td>
                                    <td>{item.quantity}</td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                    <p>Total weight: {Number(order.total_weight).toFixed(2)} lbs</p>
                </div>
            )}

            {order && printDoc === 'invoice' && (
                <div className={`${styles.printOnly} ${styles.packingList}`}>
                    <h3>Invoice: Order #{order.id}</h3>
                    <p>Ordered: {new Date(order.ordered_at).toLocaleDateString()}</p>
                    <p>
                        <strong>Bill / Ship To</strong><br />
                        {order.customer_name}<br />
                        {order.street}<br />
                        {order.city}, {order.state} {order.zip}<br />
                        {order.email}
                    </p>
                    <Table bordered>
                        <thead>
                            <tr><th>Part #</th><th>Description</th><th>Qty</th><th>Unit Price</th><th>Line Total</th></tr>
                        </thead>
                        <tbody>
                            {items.map((item) => (
                                <tr key={item.part_number}>
                                    <td>{item.part_number}</td>
                                    <td>{item.description}</td>
                                    <td>{item.quantity}</td>
                                    <td>${Number(item.unit_price).toFixed(2)}</td>
                                    <td>${(item.quantity * Number(item.unit_price)).toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                    <p>
                        Subtotal: ${Number(order.subtotal).toFixed(2)}<br />
                        Shipping &amp; Handling ({Number(order.total_weight).toFixed(2)} lbs): ${Number(order.shipping_charge).toFixed(2)}<br />
                        <strong>Total: ${Number(order.total).toFixed(2)}</strong>
                    </p>
                    <p>Paid by credit card. Authorization #: {order.authorization_number}</p>
                </div>
            )}

            {order && printDoc === 'label' && (
                <div className={`${styles.printOnly} ${styles.packingList}`}>
                    <p><strong>FROM:</strong> SEAS Auto Parts</p>
                    <h3>SHIP TO:</h3>
                    <h4>
                        {order.customer_name}<br />
                        {order.street}<br />
                        {order.city}, {order.state} {order.zip}
                    </h4>
                    <p>Order #{order.id} · {Number(order.total_weight).toFixed(2)} lbs</p>
                </div>
            )}
        </div>
    );
}

export default PackItem;
