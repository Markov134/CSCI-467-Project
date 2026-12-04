/* AI USAGE DISCLAIMER
 * For the following stuff I generated with AI it only used it for error handling and to set up the api calling.
 * 
 * Citation: AI-Generated Code
 * Tool: Google Gemini
 * Date: 12/2/2026
 * Prompt: Help me set up customer page for functionality.
 * Code Usage: Because our database was not set up until around december 2-3 which is extremely late into the semester and there was not enough time to learn how to do integration and error handling from scratch before the deadline. AI was used to speed up this process so we can so we can make the system work.
 */

import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from '../../Styles/Styles.module.css';
import Card from 'react-bootstrap/Card';
import Col from 'react-bootstrap/Col';
import Row from 'react-bootstrap/Row';
import Button from 'react-bootstrap/Button';
import { getParts, getTable } from '../../api';

const Choices = [
    { label: 'Battery', src: '/battery.jpg' },
    { label: 'Brake', src: '/brake.png' },
    { label: 'Filter', src: '/filter.png' },
    { label: 'Fuel', src: '/fuel.png' },
    { label: 'Fuse', src: '/fuse.png' },
    { label: 'Mats', src: '/mats.png' },
    { label: 'Oil', src: '/oil.jpg' },
    { label: 'Suspension', src: '/suspension.jpg' }
];

function CustomerPage() {
    const navigate = useNavigate();
    const [bestSellers, setBestSellers] = useState([]);
    const [userEmail, setUserEmail] = useState('');
    const [hoverSignOut, setHoverSignOut] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedState, setSelectedState] = useState(
        () => localStorage.getItem('seas_deliver_state') || 'Alabama'
    );

    useEffect(() => {
        localStorage.setItem('seas_deliver_state', selectedState);
    }, [selectedState]);

    useEffect(() => {
        const saved = localStorage.getItem('seas_user');
        if (saved) {
            const user = JSON.parse(saved);
            setUserEmail(user.email || user);
        }
    }, []);

    useEffect(() => {
        async function loadData() {
            const allParts = (await getParts()) || [];
            const orderItems = (await getTable('order_item')) || [];
            const soldCounts = {};

            for (const item of orderItems) {
                const num = Number(item.part_number);
                soldCounts[num] = (soldCounts[num] || 0) + (Number(item.quantity) || 0);
            }

            const ranked = allParts
                .map((p) => ({ ...p, totalSold: soldCounts[Number(p.number)] || 0 }))
                .filter((p) => p.totalSold > 0)
                .sort((a, b) => b.totalSold - a.totalSold)
                .slice(0, 6);

            setBestSellers(ranked.length > 0 ? ranked : allParts.slice(0, 8));
        }

        loadData();
    }, []);

    function handleSearchKeyDown(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            navigate(`/search?item=${encodeURIComponent(searchTerm.trim())}`);
        }
    }

    function handleItemClick(part) {
        const name = part.description || part.number || '';
        navigate(`/search?item=${encodeURIComponent(name)}`);
    }

    function handleSignOut() {
        localStorage.removeItem('seas_user');
        setUserEmail('');
        setHoverSignOut(false);
    }

    return (
        <div className={styles.background}>
            <header>
                <nav>
                    <div className={styles.nav_left}>
                        <div>
                            <img src="/seas_logo.png" width="100px" height="Auto" alt="SEAS logo" />
                        </div>
                        <div>
                            <p>Deliver to</p>
                            <select
                                value={selectedState}
                                onChange={(e) => setSelectedState(e.target.value)}
                            >
                                <option>Alabama</option>
                                <option>Alaska</option>
                                <option>Arizona</option>
                                <option>Arkansas</option>
                                <option>California</option>
                                <option>Colorado</option>
                                <option>Connecticut</option>
                                <option>Delaware</option>
                                <option>Florida</option>
                                <option>Georgia</option>
                                <option>Hawaii</option>
                                <option>Idaho</option>
                                <option>Illinois</option>
                                <option>Indiana</option>
                                <option>Iowa</option>
                                <option>Kansas</option>
                                <option>Kentucky</option>
                                <option>Louisiana</option>
                                <option>Maine</option>
                                <option>Maryland</option>
                                <option>Massachusetts</option>
                                <option>Michigan</option>
                                <option>Minnesota</option>
                                <option>Mississippi</option>
                                <option>Missouri</option>
                                <option>Montana</option>
                                <option>Nebraska</option>
                                <option>Nevada</option>
                                <option>New Hampshire</option>
                                <option>New Jersey</option>
                                <option>New Mexico</option>
                                <option>New York</option>
                                <option>North Carolina</option>
                                <option>North Dakota</option>
                                <option>Ohio</option>
                                <option>Oklahoma</option>
                                <option>Oregon</option>
                                <option>Pennsylvania</option>
                                <option>Rhode Island</option>
                                <option>South Carolina</option>
                                <option>South Dakota</option>
                                <option>Tennessee</option>
                                <option>Texas</option>
                                <option>Utah</option>
                                <option>Vermont</option>
                                <option>Virginia</option>
                                <option>Washington</option>
                                <option>West Virginia</option>
                                <option>Wisconsin</option>
                                <option>Wyoming</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <div className="nav_center">
                            <select>
                                <option>All</option>
                                <option>Replacement Parts</option>
                                <option>Accessories</option>
                                <option>Oil and Chemcials</option>
                                <option>Tools and Equipment</option>
                                <option>Paint and Body</option>
                            </select>
                            <input
                                type="search"
                                placeholder="Search Autoparts"
                                className={styles.search_bar}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyDown={handleSearchKeyDown}
                            />
                        </div>
                    </div>

                    <div className={styles.nav_right}>
                        <div>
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
                        </div>

                        <div>
                            <Button
                                as={Link}
                                to="/returnorder" variant="outline-primary">
                                Orders
                            </Button>
                        </div>
                        <div>
                            <Button
                                as={Link}
                                to="/cart" variant="outline-secondary">
                                Shopping Cart
                            </Button>
                        </div>
                    </div>
                </nav>
            </header>

            <main>
                <h1>Top Sellers</h1>
                <Row xs={1} md={4} className="g-4">
                    {Choices.map((item) => (
                        <Col key={item.label}>
                            <Card
                                as={Link}
                                to={`/search?item=${encodeURIComponent(item.label)}`}
                                className="h-100 text-decoration-none text-dark"
                            >
                                <Card.Img variant="top" src={item.src} alt={item.label} />
                                <Card.Body>
                                    <Card.Title>{item.label}</Card.Title>
                                </Card.Body>
                            </Card>
                        </Col>
                    ))}
                </Row>

                <h1>Best Sellers</h1>
                <div className="container py-5">
                    <div className="d-flex flex-nowrap overflow-x-auto gap-3 pb-3">
                        {bestSellers.map((part) => (
                            <Card
                                key={part.number}
                                onClick={() => handleItemClick(part)}
                                className="flex-shrink-0"
                                style={{ width: '200px', cursor: 'pointer' }}
                            >
                                <Card.Img
                                    variant="top"
                                    src={part.pictureurl || part.pictureURL}
                                    style={{ height: '110px', objectFit: 'cover' }}
                                />
                                <Card.Body>
                                    <Card.Title className="fs-6 text-truncate">
                                        {part.description}
                                    </Card.Title>
                                    <Card.Text>${Number(part.price)}</Card.Text>
                                    {part.totalSold > 0 && (
                                        <Card.Text>{part.totalSold} bought</Card.Text>
                                    )}
                                </Card.Body>
                            </Card>
                        ))}
                    </div>
                </div>
            </main>

            <footer>
                <div>
                    <Card>
                        <Card.Body>Want to learn more. Check out our About us! <Link to="/about">Click Here!</Link></Card.Body>
                    </Card>
                </div>
            </footer>
        </div>
    )
}

export default CustomerPage
