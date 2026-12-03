import { Link } from 'react-router-dom';
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Card from 'react-bootstrap/Card';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import styles from '../../Styles/Styles.module.css';

function SearchPage() {
    return (
        <div className={styles.background}>
            <Container>
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <h1>Search Auto Parts</h1>
                        <p>
                            show how many parts there are.
                        </p>
                    </div>
                    <div className="d-flex gap-2">
                        <Button as={Link} to="/cart" variant="secondary">
                            Cart
                        </Button>
                        <Button as={Link} to="/signin" variant="primary">
                            Sign In
                        </Button>
                    </div>
                </div>

                <Row className="g-4">
                    <Col>
                        <Card>
                            <h5>Filter Results</h5>

                            <Form.Group>
                                <Form.Label>Keyword or Part #</Form.Label>
                                <Form.Control
                                    type="text"
                                    placeholder="e.g. Brake, Oil"
                                />
                            </Form.Group>

                            <Form.Group>
                                <Form.Label>Category</Form.Label>
                                <Form.Select>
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
                                    />
                                    <Form.Control
                                        type="number"
                                        placeholder="Max"
                                    />
                                </div>
                            </Form.Group>

                            <Form.Group>
                                <Form.Label>Sort By</Form.Label>
                                <Form.Select>
                                    <option>Featured</option>
                                    <option>Price: Low to High</option>
                                    <option>Price: High to Low</option>
                                    <option>Name: A to Z</option>
                                </Form.Select>
                            </Form.Group>

                            <Form.Check
                                type="checkbox"
                                label="In stock only"
                            />

                            <Button variant="outline-danger">
                                Reset Filters
                            </Button>
                        </Card>
                    </Col>

                    <Col>
                        <Row xs={1} md={4} className="g-4">
                            {Array.from({ length: 8 }).map((_, idx) => (
                                <Col key={idx}>
                                    <Card
                                        as={Link}
                                        to="/search">
                                        <Card.Img variant="top" src="/transmission.png" />

                                        <Card.Body>
                                            <Card.Title>Card title</Card.Title>
                                            <Button variant="outline-primary">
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