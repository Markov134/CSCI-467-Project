/* AI USAGE DISCLAIMER
 * For the following stuff I generated with AI I only used it for error handling and to set up the api calling.
 * 
 * Citation: AI-Generated Code
 * Tool: Google Gemini
 * Date: 12/2/2026
 * Prompt: Help me set up the cart page for functionality.
 * Code Usage: Because our database was not set up until around december 2-3 which is extremely late into the semester and there was not enough time to learn how to do integration and error handling from scratch before the deadline. AI was used to speed up this process so we can so we can make the system work.
 */

import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from '../../Styles/Styles.module.css';
import ListGroup from 'react-bootstrap/ListGroup';
import Card from 'react-bootstrap/Card';
import Button from 'react-bootstrap/Button';
import { getParts } from '../../api';

function Cart() {
    const navigate = useNavigate();
    const [cart, setCart] = useState([]);

    useEffect(() => {
        const saved = JSON.parse(localStorage.getItem('seas_cart') || '[]');
        setCart(saved);

        async function syncCatalog() {
            try {
                const partsData = await getParts();
                if (!Array.isArray(partsData) || saved.length === 0) return;

                const updated = saved.map((item) => {
                    const latest = partsData.find((p) => p.number === item.number);
                    if (!latest) return item;

                    const latestStock = Number(latest.quantity ?? item.stock ?? 0);
                    return {
                        ...item,
                        description: latest.description || item.description,
                        price: Number(latest.price ?? item.price),
                        weight: Number(latest.weight ?? item.weight),
                        pictureURL: latest.pictureurl || latest.pictureURL || item.pictureURL,
                        stock: latestStock,
                        quantity: latestStock > 0 ? Math.min(item.quantity, latestStock) : 0,
                    };
                });

                setCart(updated);
                localStorage.setItem('seas_cart', JSON.stringify(updated));
            } catch (err) {
                console.error('Failed to sync cart with catalog:', err);
            }
        }

        syncCatalog();
    }, []);

    function updateCart(nextCart) {
        setCart(nextCart);
        localStorage.setItem('seas_cart', JSON.stringify(nextCart));
    }

    function handleRemove(partNumber) {
        const nextCart = cart.filter((item) => item.number !== partNumber);
        updateCart(nextCart);
    }

    const totalItems = cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    const totalPrice = cart.reduce(
        (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
        0
    );
    const hasZeroQuantity = cart.some((item) => Number(item.quantity || 0) <= 0);

    function handleCheckout() {
        if (cart.length === 0 || hasZeroQuantity) return;
        const savedUser = localStorage.getItem('seas_user');
        if (!savedUser) {
            navigate('/signin', { state: { from: '/checkout' } });
            return;
        }
        navigate('/checkout');
    }

    return (
        <div className={styles.background}>
            <header>
                <Card>
                    <Card.Body>Your Shopping Cart</Card.Body>
                </Card>
            </header>

            <main>
                <div>
                    {cart.length === 0 ? (
                        <Card className="my-2">
                            <Card.Body>Your cart is empty.</Card.Body>
                        </Card>
                    ) : (
                        cart.map((item) => (
                            <ListGroup key={item.number} horizontal className="my-2">
                                <ListGroup.Item className="flex-grow-1">
                                    <img src={item.pictureURL}
                                        alt={item.description} />
                                </ListGroup.Item>
                                <ListGroup.Item className="flex-grow-1">
                                    <p>{item.description}</p>
                                    <p>Price: ${Number(item.price).toFixed(2)}</p>
                                    <p>Quantity: {item.quantity}</p>
                                    {Number(item.quantity) <= 0 && (
                                        <p className="text-danger mb-0">Out of stock — remove to checkout</p>
                                    )}
                                </ListGroup.Item>
                                <ListGroup.Item className="d-flex align-items-center flex-nowrap">
                                    <Button variant="danger" onClick={() => handleRemove(item.number)}>Remove</Button>
                                </ListGroup.Item>
                            </ListGroup>
                        ))
                    )}
                </div>
            </main>

            <footer>
                <Card>
                    <Card.Body><big>Total Items: {totalItems}</big></Card.Body>
                    <Card.Body><big>Price: ${totalPrice.toFixed(2)}</big></Card.Body>
                    {cart.length > 0 && (
                        <Card.Body>
                            {hasZeroQuantity && (
                                <p className="text-danger">
                                    Remove any out-of-stock items (quantity 0) before checking out.
                                </p>
                            )}
                            <Button
                                variant="primary"
                                disabled={hasZeroQuantity}
                                onClick={handleCheckout}
                            >
                                Proceed To Checkout
                            </Button>
                        </Card.Body>
                    )}
                    <Card.Body>
                        <Button as={Link} to="/customer" variant="info">Back to customer page</Button>
                    </Card.Body>
                </Card>
            </footer>
        </div>
    )
}

export default Cart