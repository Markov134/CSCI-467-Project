/* AI USAGE DISCLAIMER
 * For the following stuff I generated with AI it only used it for error handling and to set up the api calling.
 * 
 * Citation: AI-Generated Code
 * Tool: Google Gemini
 * Date: 12/2/2026
 * Prompt: Help me set up search page for functionality.
 * Code Usage: Because our database was not set up until around december 2-3 which is extremely late into the semester and there was not enough time to learn how to do integration and error handling from scratch before the deadline. AI was used to speed up this process so we can so we can make the system work.
 */

import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Card from 'react-bootstrap/Card';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import styles from '../../Styles/Styles.module.css';
import { getParts } from '../../api';

function SearchPage() {
    const [params] = useSearchParams();
    const startQuery = params.get('item') || '';

    const [parts, setParts] = useState([]);
    const [query, setQuery] = useState(startQuery);
    const [category, setCategory] = useState('All');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [sortBy, setSortBy] = useState('Featured');
    const [inStockOnly, setInStockOnly] = useState(false);
    const [userEmail, setUserEmail] = useState('');
    const [hoverSignOut, setHoverSignOut] = useState(false);

    useEffect(() => {
        setQuery(startQuery);
    }, [startQuery]);

    useEffect(() => {
        async function loadParts() {
            const data = await getParts();
            if (Array.isArray(data)) {
                setParts(data);
            }
        }
        loadParts();
    }, []);

    useEffect(() => {
        const saved = localStorage.getItem('seas_user');
        if (saved) {
            const user = JSON.parse(saved);
            setUserEmail(user.email || user);
        }
    }, []);

    function handleAddToCart(part) {
        const cart = JSON.parse(localStorage.getItem('seas_cart') || '[]');
        const existing = cart.find((item) => item.number === part.number);

        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({
                number: part.number,
                description: part.description,
                price: Number(part.price),
                weight: Number(part.weight),
                pictureURL: part.pictureurl || part.pictureURL,
                stock: Number(part.quantity),
                quantity: 1,
            });
        }

        localStorage.setItem('seas_cart', JSON.stringify(cart));
    }

    function handleReset() {
        setQuery('');
        setCategory('All');
        setMinPrice('');
        setMaxPrice('');
        setSortBy('Featured');
        setInStockOnly(false);
    }

    const shownParts = parts
        .filter((part) => {
            const q = query.trim().toLowerCase();
            if (q) {
                const desc = (part.description || '').toLowerCase();
                const partNum = String(part.number || '');
                if (!desc.includes(q) && !partNum.includes(q)) {
                    return false;
                }
            }

            if (category !== 'All') {
                if (part.category) {
                    if (part.category !== category) {
                        return false;
                    }
                } else {
                    const desc = (part.description || '').toLowerCase();
                    const keywords = {
                        'Replacement Parts': ['brake', 'filter', 'fuel', 'fuse', 'battery', 'suspension'],
                        'Accessories': ['mat', 'mats'],
                        'Oil and Chemcials': ['oil', 'fluid', 'coolant'],
                        'Tools and Equipment': ['wrench', 'socket', 'jack', 'tool'],
                        'Paint and Body': ['paint', 'body', 'bumper'],
                    };
                    const words = keywords[category] || [];
                    if (words.length > 0 && !words.some((w) => desc.includes(w))) {
                        return false;
                    }
                }
            }

            const price = Number(part.price);
            if (minPrice !== '' && price < Number(minPrice)) {
                return false;
            }

            if (maxPrice !== '' && price > Number(maxPrice)) {
                return false;
            }

            if (inStockOnly && (Number(part.quantity)) <= 0) {
                return false;
            }

            return true;
        })
        .sort((a, b) => {
            if (sortBy === 'Price: Low to High') {
                return (Number(a.price)) - (Number(b.price));
            }
            if (sortBy === 'Price: High to Low') {
                return (Number(b.price)) - (Number(a.price));
            }
            if (sortBy === 'Name: A to Z') {
                return (a.description || '').localeCompare(b.description || '');
            }
            return 0;
        });

    const alertClicked = () => {
        alert('Item Added To Cart');
    };

    function handleSignOut() {
        localStorage.removeItem('seas_user');
        setUserEmail('');
        setHoverSignOut(false);
    }

    return (
        <div className={styles.background}>
            <Container>
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <h1>Search Auto Parts</h1>
                        <p>
                            {shownParts.length} parts found
                        </p>
                    </div>
                    <div className="d-flex gap-2">
                        <Button as={Link} to="/cart" variant="secondary">
                            Cart
                        </Button>
                        {userEmail ? (
                            <Button
                                variant={hoverSignOut ? 'outline-danger' : 'outline-info'}
                                onMouseEnter={() => setHoverSignOut(true)}
                                onMouseLeave={() => setHoverSignOut(false)}
                                onClick={handleSignOut}
                            >
                                {hoverSignOut ? 'Sign out' : userEmail}
                            </Button>
                        ) : (
                            <Button as={Link} to="/signin" variant="outline-info">
                                Sign in
                            </Button>
                        )}
                        <Button as={Link} to="/customer" variant="info">Back to customer page</Button>
                    </div>
                </div>

                <Row className="g-4">
                    <Col md={4}>
                        <Card>
                            <h5>Filter Results</h5>

                            <Form.Group>
                                <Form.Label>Keyword or Part #</Form.Label>
                                <Form.Control
                                    type="text"
                                    placeholder="e.g. Brake, Oil"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                />
                            </Form.Group>

                            <Form.Group>
                                <Form.Label>Category</Form.Label>
                                <Form.Select
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                >
                                    <option>All</option>
                                    <option>Replacement Parts</option>
                                    <option>Accessories</option>
                                    <option>Oil and Chemcials</option>
                                    <option>Tools and Equipment</option>
                                    <option>Paint and Body</option>
                                </Form.Select>
                            </Form.Group>

                            <Form.Group>
                                <Form.Label>Price Range</Form.Label>
                                <div className="d-flex gap-2">
                                    <Form.Control
                                        type="number"
                                        placeholder="Min"
                                        value={minPrice}
                                        onChange={(e) => setMinPrice(e.target.value)}
                                    />
                                    <Form.Control
                                        type="number"
                                        placeholder="Max"
                                        value={maxPrice}
                                        onChange={(e) => setMaxPrice(e.target.value)}
                                    />
                                </div>
                            </Form.Group>

                            <Form.Group>
                                <Form.Label>Sort By</Form.Label>
                                <Form.Select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                >
                                    <option>Featured</option>
                                    <option>Price: Low to High</option>
                                    <option>Price: High to Low</option>
                                    <option>Name: A to Z</option>
                                </Form.Select>
                            </Form.Group>

                            <Form.Check
                                type="checkbox"
                                label="In stock only"
                                checked={inStockOnly}
                                onChange={(e) => setInStockOnly(e.target.checked)}
                            />

                            <Button variant="outline-danger" onClick={handleReset}>
                                Reset Filters
                            </Button>
                        </Card>
                    </Col>

                    <Col>
                        <Row xs={1} md={4} className="g-4">
                            {shownParts.map((part) => (
                                <Col key={part.number}>
                                    <Card className="h-100 d-flex flex-column">
                                        <Card.Img
                                            variant="top"
                                            src={part.pictureurl || part.pictureURL}
                                        />

                                        <Card.Body className="d-flex flex-column flex-grow-1">
                                            <Card.Title
                                                title={part.description}
                                                style={{
                                                    display: '-webkit-box',
                                                    WebkitLineClamp: 3,
                                                    WebkitBoxOrient: 'vertical',
                                                    overflow: 'hidden',
                                                    height: '4.2rem',
                                                    marginBottom: '0.25rem',
                                                }}
                                            >
                                                {part.description}
                                            </Card.Title>
                                            <Card.Text>${Number(part.price || 0)}</Card.Text>
                                            <Card.Text>Stock: {part.quantity ?? 0}</Card.Text>
                                            <Button
                                                variant="outline-primary"
                                                disabled={(part.quantity ?? 0) <= 0}
                                                onClick={() => {
                                                    handleAddToCart(part);
                                                    alertClicked();
                                                }}
                                            >
                                                Add to cart
                                            </Button>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            ))}
                        </Row>

                    </Col>
                </Row>
            </Container>
        </div>
    );
}

export default SearchPage