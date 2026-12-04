/* AI USAGE DISCLAIMER
 * For the following stuff I generated with AI it only used it for error handling and to set up the api calling.
 * 
 * Citation: AI-Generated Code
 * Tool: Google anti-gravity
 * Date: 12/3/2026
 * Prompt: Help me set up the checkout page for api calling and error handling.
 * Code Usage: Because our database was not set up until around december 2-3 which is extremely late into the semester and there was not enough time to learn how to do integration and error handling from scratch before the deadline. AI was used to speed up this process so we can so we can make the system work.
 */

import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Form from 'react-bootstrap/Form';
import ListGroup from 'react-bootstrap/ListGroup';
import SimpleButton from '../../components/SimpleButton';
import FormFillQuestion from '../../components/FormFillQuestion';
import { authorizeCreditCard, getParts, getTable, insertRow, updateRows } from '../../api';

function Checkout() {
    const navigate = useNavigate();
    const [cart, setCart] = useState([]);
    const [brackets, setBrackets] = useState([]);
    const [userId, setUserId] = useState(null);

    const [cardholder, setCardholder] = useState('');
    const [cardNumber, setCardNumber] = useState('');
    const [month, setMonth] = useState('');
    const [year, setYear] = useState('');
    const [securityCode, setSecurityCode] = useState('');

    const [email, setEmail] = useState('');
    const [address, setAddress] = useState('');
    const [city, setCity] = useState('');
    const [state, setState] = useState('');
    const [zip, setZip] = useState('');
    const [saveInfo, setSaveInfo] = useState(false);

    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [placedOrder, setPlacedOrder] = useState(null);

    useEffect(() => {
        const savedUser = localStorage.getItem('seas_user');
        if (!savedUser) {
            navigate('/signin', { replace: true, state: { from: '/checkout' } });
            return;
        }

        const user = JSON.parse(savedUser);
        setUserId(user.id || null);
        setEmail(user.email || '');

        const savedCart = JSON.parse(localStorage.getItem('seas_cart') || '[]');
        setCart(savedCart);

        async function loadCheckoutData() {
            let savedState = '';
            const savedShipping = localStorage.getItem('seas_shipping');
            if (savedShipping) {
                const info = JSON.parse(savedShipping);
                setEmail(info.email || user.email || '');
                setAddress(info.address || '');
                setCity(info.city || '');
                setZip(info.zip || '');
                savedState = info.state || '';
                setSaveInfo(true);
            }

            if (!savedState && user.id) {
                try {
                    const orders = await getTable('customer_order', { user_id: user.id });
                    if (Array.isArray(orders) && orders.length > 0) {
                        const latest = orders[orders.length - 1];
                        if (latest.state) {
                            savedState = latest.state;
                        }
                    }
                } catch (err) {
                    console.error('Failed to look up previous orders:', err);
                }
            }

            if (!savedState) {
                savedState = localStorage.getItem('seas_deliver_state') || '';
            }
            if (savedState) {
                setState(savedState);
            }

            try {
                const data = await getTable('shipping_bracket');
                if (Array.isArray(data)) {
                    setBrackets(data);
                }
            } catch (err) {
                setError(err.message || 'Could not load shipping rates.');
            }
        }

        loadCheckoutData();
    }, [navigate]);

    const subtotal = cart.reduce(
        (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
        0
    );

    const totalWeight = cart.reduce(
        (sum, item) => sum + Number(item.weight || 0) * Number(item.quantity || 0),
        0
    );

    const bracket = brackets.find((b) => {
        const min = Number(b.min_weight);
        const max = b.max_weight === null ? Infinity : Number(b.max_weight);
        return totalWeight >= min && totalWeight < max;
    });

    const shipping =
        cart.length === 0 || subtotal > 250
            ? 0
            : bracket
                ? Number(bracket.charge)
                : 0;
    const total = subtotal + shipping;

    async function handleSubmit(e) {
        e.preventDefault();
        if (submitting) return;
        setError('');

        if (!localStorage.getItem('seas_user')) {
            navigate('/signin', { state: { from: '/checkout' } });
            return;
        }

        if (cart.length === 0) {
            setError('Your cart is empty.');
            return;
        }

        if (cart.some((item) => Number(item.quantity || 0) <= 0)) {
            setError('Your cart has an out-of-stock item (quantity 0). Remove it in your cart first.');
            return;
        }

        if (subtotal <= 250 && !bracket) {
            setError('Shipping rates are not loaded yet.');
            return;
        }

        if (
            !cardholder.trim() || !cardNumber.trim() || !month.trim() || !year.trim() ||
            !securityCode.trim() || !email.trim() || !address.trim() ||
            !city.trim() || !state.trim() || !zip.trim()
        ) {
            setError('Please fill out all required fields.');
            return;
        }

        setSubmitting(true);
        try {
            const latestParts = await getParts({ numbers: cart.map((item) => item.number) });
            const stockByPart = {};
            for (const p of latestParts) {
                stockByPart[p.number] = Number(p.quantity ?? 0);
            }

            for (const item of cart) {
                const available = stockByPart[item.number] ?? 0;
                if (available < Number(item.quantity)) {
                    setError(`Not enough stock for ${item.description} (${available} left).`);
                    return;
                }
            }

            const trimmedYear = year.trim();
            const fullYear = trimmedYear.length === 2 ? `20${trimmedYear}` : trimmedYear;

            const auth = await authorizeCreditCard({
                card_number: cardNumber.replace(/[\s-]+/g, ''),
                expiration_date: `${fullYear}-${month.trim().padStart(2, '0')}`,
                amount: total.toFixed(2),
            });

            if (auth.errors || auth.error) {
                setError(auth.errors || auth.error);
                return;
            }

            if (auth.authorized === false) {
                setError(auth.reason || 'Credit card was declined.');
                return;
            }

            const authNumber = auth.authorization || auth.authorization_number;
            if (!authNumber) {
                setError('Credit card was not authorized.');
                return;
            }

            const order = await insertRow('customer_order', {
                user_id: userId,
                customer_name: cardholder.trim(),
                email: email.trim(),
                street: address.trim(),
                city: city.trim(),
                state: state.trim(),
                zip: zip.trim(),
                subtotal: subtotal.toFixed(2),
                total_weight: totalWeight.toFixed(2),
                shipping_charge: shipping.toFixed(2),
                total: total.toFixed(2),
                authorization_number: String(authNumber),
                status: 'authorized',
            });

            for (const item of cart) {
                const qty = Number(item.quantity);
                await insertRow('order_item', {
                    order_id: order.id,
                    part_number: Number(item.number),
                    description: item.description,
                    quantity: qty,
                    unit_price: Number(item.price).toFixed(2),
                    unit_weight: Number(item.weight).toFixed(2),
                });

                await updateRows(
                    'inventory',
                    { part_number: Number(item.number) },
                    {
                        quantity_on_hand: stockByPart[item.number] - qty,
                        updated_at: new Date().toISOString(),
                    }
                );
            }

            if (saveInfo) {
                localStorage.setItem('seas_shipping', JSON.stringify({
                    email: email.trim(),
                    address: address.trim(),
                    city: city.trim(),
                    state: state.trim(),
                    zip: zip.trim(),
                }));
            } else {
                localStorage.removeItem('seas_shipping');
            }

            localStorage.removeItem('seas_cart');
            setPlacedOrder({ order, items: cart });
            setCart([]);
        } catch (err) {
            setError(err.message || 'Could not complete checkout.');
        } finally {
            setSubmitting(false);
        }
    }

    if (placedOrder) {
        return (
            <div className="container py-5" style={{ maxWidth: '600px' }}>
                <Card>
                    <Card.Body>
                        <Card.Title>Order Confirmed</Card.Title>
                        <p>Order #: {placedOrder.order.id}</p>
                        <p>Authorization #: {placedOrder.order.authorization_number}</p>
                        <p>Total: ${Number(placedOrder.order.total).toFixed(2)}</p>
                        <ListGroup className="mb-3">
                            {placedOrder.items.map((item) => (
                                <ListGroup.Item key={item.number}>
                                    {item.description} x {item.quantity} - ${(Number(item.price) * Number(item.quantity)).toFixed(2)}
                                </ListGroup.Item>
                            ))}
                        </ListGroup>
                        <Button as={Link} to="/customer" variant="primary">Back to Store</Button>
                    </Card.Body>
                </Card>
            </div>
        );
    }

    if (cart.length === 0) {
        return (
            <div className="container py-5" style={{ maxWidth: '500px' }}>
                <Card>
                    <Card.Body>
                        <Card.Title>Your cart is empty.</Card.Title>
                        <Button as={Link} to="/search" variant="primary">Browse Parts</Button>
                    </Card.Body>
                </Card>
            </div>
        );
    }

    return (
        <div className="container py-5">
            <Container>
                {error && <Alert variant="danger">{error}</Alert>}
                <Row className="g-4">
                    <Col md={4}>
                        <Form onSubmit={handleSubmit}>
                            <FormFillQuestion
                                question="Cardholder Name"
                                type="text"
                                id="formCardholder"
                                name="cardholder"
                                placeholder="Enter the name on the card"
                                value={cardholder}
                                onChange={(e) => setCardholder(e.target.value)}
                                required
                                helpText="Secure checkout, we will never store your card number."
                            />
                            <FormFillQuestion
                                question="Card #"
                                type="text"
                                id="formCardNumber"
                                name="cardNumber"
                                placeholder="4111 1111 1111 1111"
                                value={cardNumber}
                                onChange={(e) => setCardNumber(e.target.value)}
                                required
                                helpText="Test cards: 4111111111111111 (approve) or 4000000000000002 (decline)"
                            />
                            <div className="d-flex gap-2">
                                <FormFillQuestion
                                    question="Month"
                                    type="text"
                                    id="formMonth"
                                    name="month"
                                    placeholder="MM"
                                    value={month}
                                    onChange={(e) => setMonth(e.target.value)}
                                    required
                                />
                                <FormFillQuestion
                                    question="Year"
                                    type="text"
                                    id="formYear"
                                    name="year"
                                    placeholder="YYYY"
                                    value={year}
                                    onChange={(e) => setYear(e.target.value)}
                                    required
                                />
                                <FormFillQuestion
                                    question="Security code"
                                    type="text"
                                    id="formSecurityCode"
                                    name="securityCode"
                                    placeholder="Security Code"
                                    value={securityCode}
                                    onChange={(e) => setSecurityCode(e.target.value)}
                                    required
                                />
                            </div>

                            <FormFillQuestion
                                question="Email address"
                                type="email"
                                id="formEmail"
                                name="email"
                                placeholder="Enter email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />

                            <FormFillQuestion
                                question="Address"
                                type="text"
                                id="formAddress"
                                name="address"
                                placeholder="Address"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                required
                            />

                            <div className="d-flex gap-2">
                                <FormFillQuestion
                                    question="City"
                                    type="text"
                                    id="formCity"
                                    name="city"
                                    placeholder="City"
                                    value={city}
                                    onChange={(e) => setCity(e.target.value)}
                                    required
                                />
                                <FormFillQuestion
                                    question="State"
                                    type="text"
                                    id="formState"
                                    name="state"
                                    placeholder="State"
                                    value={state}
                                    onChange={(e) => setState(e.target.value)}
                                    required
                                />
                            </div>

                            <FormFillQuestion
                                question="Zip"
                                type="text"
                                id="formZip"
                                name="zip"
                                placeholder="Zip"
                                value={zip}
                                onChange={(e) => setZip(e.target.value)}
                                required
                            />

                            <Form.Check
                                className="mb-3"
                                type="checkbox"
                                label="Save my shipping info"
                                checked={saveInfo}
                                onChange={(e) => setSaveInfo(e.target.checked)}
                            />

                            <SimpleButton
                                label={submitting ? 'Processing...' : 'Pay'}
                                type="submit"
                            />
                        </Form>
                    </Col>

                    <Col md={8} className="d-flex flex-column">
                        <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                            <ListGroup as="ol" numbered className="g-4">
                                {cart.map((item) => (
                                    <ListGroup.Item as="li" key={item.number}>
                                        {item.description} - ${Number(item.price).toFixed(2)} x {item.quantity}
                                    </ListGroup.Item>
                                ))}
                            </ListGroup>
                        </div>

                        <div className="mt-3 border-top pt-2">
                            <p>Subtotal: ${subtotal.toFixed(2)}</p>
                            <p>Shipping: ${shipping.toFixed(2)}</p>
                            <p className="fw-bold">Total Price: ${total.toFixed(2)}</p>
                        </div>
                    </Col>
                    <Button as={Link} to="/customer" variant="info">Back to customer page</Button>
                </Row>
            </Container>
        </div>
    );
}

export default Checkout;