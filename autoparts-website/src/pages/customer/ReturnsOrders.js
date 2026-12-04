import { Link } from 'react-router-dom';
import styles from '../../Styles/Styles.module.css';
import Card from 'react-bootstrap/Card';
import ListGroup from 'react-bootstrap/ListGroup';
import Button from 'react-bootstrap/Button';

function ReturnsOrders() {
    return (
        <div className={styles.background}>
            <header>
                <Card>
                    <Card.Body>Your Orders</Card.Body>
                </Card>
            </header>
            <main style={{ overflowY: 'auto' }}>
                <ListGroup horizontal >
                    <ListGroup.Item>This</ListGroup.Item>
                    <ListGroup.Item>ListGroup</ListGroup.Item>
                    <ListGroup.Item>renders</ListGroup.Item>
                    <ListGroup.Item>horizontally!</ListGroup.Item>
                </ListGroup>
            </main>
            <footer>
                <Button as={Link} to="/customer" variant="info">Back to customer page</Button>
            </footer>
        </div>
    )
}

export default ReturnsOrders