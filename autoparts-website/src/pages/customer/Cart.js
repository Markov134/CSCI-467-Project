import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import styles from '../../Styles/Styles.module.css';
import ListGroup from 'react-bootstrap/ListGroup';
import Card from 'react-bootstrap/Card';
import Button from 'react-bootstrap/Button';
import { getParts } from '../../api';

function Cart() {
    const [cart, setCart] = useState([]);

    useEffect(() => {
        const saved = JSON.parse(localStorage.getItem('seas_cart') || '[]');
        setCart(saved);

        async function syncCatalog() {
            const partsData = await getParts();
            if (!Array.isArray(partsData) || saved.length === 0) return;

            const updated = saved.map((item) => {
                const latest = partsData.find((p) => p.number === item.number);
                if (!latest) return item;

                const latestStock = Number(latest.quantity ?? item.stock ?? 0);
                return {
                    ...item,
                    description: item.description,
                    price: Number(item.price),
                    weight: Number(item.weight),
                    pictureURL: latest.pictureurl || latest.pictureURL || item.pictureURL,
                    stock: latestStock,
                    quantity: latestStock > 0 ? Math.min(item.quantity, latestStock) : 0,
                };
            });

            setCart(updated);
            localStorage.setItem('seas_cart', JSON.stringify(updated));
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
                                    <p>Price: ${Number(item.price)}</p>
                                    <p>Quantity: {item.quantity}</p>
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
                    <Card.Body><big>Price: ${totalPrice}</big></Card.Body>
                    {cart.length > 0 && (
                        <Card.Body>
                            <Button variant="primary"
                                as={Link}
                                to={"/checkout"}
                            >
                                Proceed To Checkout
                            </Button>

                        </Card.Body>
                    )}
                </Card>
            </footer>
        </div>
    )
}

export default Cart