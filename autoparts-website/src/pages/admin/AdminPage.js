import styles from '../../Styles/Styles.module.css';
import { Col, Row, Table } from 'react-bootstrap';
import { getTable, updateRows } from '../../api';
import { useState, useEffect } from 'react';

function AdminPage() {

    const [brackets, setBrackets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedId, setSelectedId] = useState("1");
    const [newRate, setNewRate] = useState("");

    const [orders, setOrders] = useState([]);
    const [ordersLoading, setOrdersLoading] = useState(false);
    const [ordersError, setOrdersError] = useState("");
    const [ordersLoaded, setOrdersLoaded] = useState(false);

    const [sortColumn, setSortColumn] = useState("id");
    const [sortDirection, setSortDirection] = useState("asc");

    const loadBrackets = () => {
        setLoading(true);
        setError("");
        return getTable("shipping_bracket")
            .then(data => setBrackets(data))
            .catch(err => {
                console.error("Error fetching shipping brackets:", err);
                setError("Could not load shipping rates. Make sure the API server is running.");
            })
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        loadBrackets();
    }, []);

    const handleUpdate = async () => {
        if (newRate === "") return;

        try {
            await updateRows(
                "shipping_bracket",
                { id: Number(selectedId) },
                { charge: Number(newRate) }
            );
            await loadBrackets();
            setNewRate("");
        } catch (err) {
            console.error("Error updating shipping rate:", err);
            setError(err.message || "Error updating shipping rate.");
        }
    };

    const loadOrders = () => {
        setOrdersLoading(true);
        setOrdersError("");
        return getTable("customer_order")
            .then(data => {
                setOrders(data);
                setOrdersLoaded(true);
            })
            .catch(err => {
                console.error("Error fetching orders:", err);
                setOrdersError("Could not load orders. Make sure the API server is running.");
            })
            .finally(() => setOrdersLoading(false));
    };

    const handleSort = (column) => {
        if (sortColumn === column) {
            setSortDirection(prev => (prev === "asc" ? "desc" : "asc"));
        } else {
            setSortColumn(column);
            setSortDirection("asc");
        }
    };

    const sortIndicator = (column) => {
        if (sortColumn !== column) return "";
        return sortDirection === "asc" ? " ▲" : " ▼";
    };

    const sortedOrders = [...orders].sort((a, b) => {
        const numericCols = ["id", "total_weight", "subtotal", "shipping_charge", "total"];
        let cmp = 0;

        if (numericCols.includes(sortColumn)) {
            cmp = Number(a[sortColumn]) - Number(b[sortColumn]);
        } else if (sortColumn === "ordered_at") {
            cmp = new Date(a.ordered_at) - new Date(b.ordered_at);
        } else if (sortColumn === "address") {
            const addrA = `${a.city} ${a.state} ${a.street} ${a.zip}`;
            const addrB = `${b.city} ${b.state} ${b.street} ${b.zip}`;
            cmp = addrA.localeCompare(addrB);
        } else {
            cmp = String(a[sortColumn] ?? "").localeCompare(String(b[sortColumn] ?? ""));
        }

        return sortDirection === "asc" ? cmp : -cmp;
    });

    const headerStyle = { cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap' };

    return (
        <div className={styles.background}>
            <h1>Welcome to the Admin Page!</h1>

            <div className={styles.InfoBlock}>
                <h2>Admin Information</h2>

                <p>Current shipping rate:</p>
                {loading && brackets.length === 0 && <p>Loading shipping rates...</p>}
                {error && <p style={{ color: '#ffb3b3' }}>{error}</p>}
                {brackets.map((b) => (
                    <p key={b.id}>
                        {b.max_weight
                            ? `${b.min_weight}-${b.max_weight} lbs`
                            : `${b.min_weight}+ lbs`}: ${b.charge}
                    </p>
                ))}

                <h2>Set a new shipping rate</h2>
                <Row>
                    <Col xs={12} md={6}>
                        <select
                            name="shippingRate"
                            id="shippingRate"
                            value={selectedId}
                            onChange={(e) => setSelectedId(e.target.value)}
                        >
                            <option value="1">0-5 lbs</option>
                            <option value="2">5-20 lbs</option>
                            <option value="3">20-50 lbs</option>
                            <option value="4">50+ lbs</option>
                        </select>
                    </Col>
                    <Col xs={12} md={6}>
                        <input
                            type="number"
                            step="0.01"
                            min="0"
                            name="newRate"
                            id="newRate"
                            placeholder="Enter new rate"
                            value={newRate}
                            onChange={(e) => setNewRate(e.target.value)}
                        />
                    </Col>
                </Row>
                <Row>
                    <button onClick={handleUpdate}>Update Shipping Rate</button>
                </Row>
            </div>

            <div className={styles.InfoBlock}>
                <h2>Order Management</h2>
                <p>View and manage orders:</p>
                <button onClick={loadOrders} disabled={ordersLoading}>
                    {ordersLoading ? "Loading Orders..." : ordersLoaded ? "Refresh Orders" : "View Orders"}
                </button>

                {ordersError && <p style={{ color: '#ffb3b3', marginTop: '12px' }}>{ordersError}</p>}

                {ordersLoaded && orders.length === 0 && (
                    <p style={{ marginTop: '12px' }}>No orders found in the database.</p>
                )}

                {orders.length > 0 && (
                    <Table striped bordered hover variant="dark" responsive className="mt-3 text-start">
                        <thead>
                            <tr>
                                <th style={headerStyle} onClick={() => handleSort("id")}>
                                    Order #{sortIndicator("id")}
                                </th>
                                <th style={headerStyle} onClick={() => handleSort("ordered_at")}>
                                    Date{sortIndicator("ordered_at")}
                                </th>
                                <th style={headerStyle} onClick={() => handleSort("customer_name")}>
                                    Customer{sortIndicator("customer_name")}
                                </th>
                                <th style={headerStyle} onClick={() => handleSort("address")}>
                                    Address{sortIndicator("address")}
                                </th>
                                <th style={headerStyle} onClick={() => handleSort("total_weight")}>
                                    Weight{sortIndicator("total_weight")}
                                </th>
                                <th style={headerStyle} onClick={() => handleSort("subtotal")}>
                                    Subtotal{sortIndicator("subtotal")}
                                </th>
                                <th style={headerStyle} onClick={() => handleSort("shipping_charge")}>
                                    Shipping{sortIndicator("shipping_charge")}
                                </th>
                                <th style={headerStyle} onClick={() => handleSort("total")}>
                                    Total{sortIndicator("total")}
                                </th>
                                <th style={headerStyle} onClick={() => handleSort("authorization_number")}>
                                    Auth #{sortIndicator("authorization_number")}
                                </th>
                                <th style={headerStyle} onClick={() => handleSort("status")}>
                                    Status{sortIndicator("status")}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {sortedOrders.map((o) => (
                                <tr key={o.id}>
                                    <td>{o.id}</td>
                                    <td>{new Date(o.ordered_at).toLocaleDateString()}</td>
                                    <td>
                                        <div>{o.customer_name}</div>
                                        <small>{o.email}</small>
                                    </td>
                                    <td>{`${o.street}, ${o.city}, ${o.state} ${o.zip}`}</td>
                                    <td>{o.total_weight} lbs</td>
                                    <td>${o.subtotal}</td>
                                    <td>${o.shipping_charge}</td>
                                    <td>${o.total}</td>
                                    <td>{o.authorization_number}</td>
                                    <td>{o.status}</td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                )}
            </div>
        </div>
    )
}

export default AdminPage
