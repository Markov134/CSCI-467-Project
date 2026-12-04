import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Form from 'react-bootstrap/Form';
import Table from 'react-bootstrap/Table';
import { getTable } from '../../api';
import styles from '../../Styles/Styles.module.css';
import FormFillQuestion from '../../components/FormFillQuestion';
import SimpleButton from '../../components/SimpleButton';

function PrintPacking() {
    const [searchParams, setSearchParams] = useSearchParams();
    const orderId = searchParams.get('order');

    const [input, setInput] = useState(orderId ?? '');
    const [order, setOrder] = useState(null);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        setInput(orderId ?? '');
    }, [orderId]);

    useEffect(() => {
        setOrder(null);
        setItems([]);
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

    function handleSubmit(e) {
        e.preventDefault();
        if (input) setSearchParams({ order: input });
    }

    const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);

    return (
        <div>
            <div className={styles.noPrint}>
                <h2>Print Packing Lists</h2>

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
            </div>

            {order && (
                <div className={styles.packingList}>
                    {order.status === 'shipped' && (
                        <p className={styles.noPrint}>
                            <strong>Note:</strong> this order has already shipped. This is a reprint.
                        </p>
                    )}

                    <h3>Packing List: Order #{order.id}</h3>
                    <p>Ordered: {new Date(order.ordered_at).toLocaleDateString()}</p>

                    <h5>Ship To</h5>
                    <p>
                        {order.customer_name}<br />
                        {order.street}<br />
                        {order.city}, {order.state} {order.zip}
                    </p>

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
                                    <td>☐</td>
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

                    <p>
                        Total items: {totalQuantity}<br />
                        Total weight: {Number(order.total_weight).toFixed(2)} lbs
                    </p>

                    <div className={styles.noPrint}>
                        <SimpleButton label="Print" onClick={() => window.print()} />
                    </div>
                </div>
            )}
        </div>
    );
}

export default PrintPacking;
