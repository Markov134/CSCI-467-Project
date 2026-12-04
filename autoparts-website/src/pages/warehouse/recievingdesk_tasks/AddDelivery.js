import { useEffect, useState } from 'react';
import Form from 'react-bootstrap/Form';
import Table from 'react-bootstrap/Table';
import styles from '../../../Styles/Styles.module.css';
import BackButton from '../../../components/BackButton';
import FormFillQuestion from '../../../components/FormFillQuestion';
import SimpleButton from '../../../components/SimpleButton';
import { getParts, receiveDelivery } from '../../../api';

const MAX_RESULTS = 25;

function AddDelivery() {
    const [parts, setParts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [query, setQuery] = useState('');
    const [selected, setSelected] = useState(null);
    const [quantity, setQuantity] = useState('');
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        getParts()
            .then((data) => setParts(Array.isArray(data) ? data : []))
            .catch((err) => setError(`Could not load parts: ${err.message}`))
            .finally(() => setLoading(false));
    }, []);

    const q = query.trim().toLowerCase();
    const results = q
        ? parts
              .filter((part) => {
                  const desc = (part.description || '').toLowerCase();
                  const partNum = String(part.number || '');
                  return desc.includes(q) || partNum.includes(q);
              })
              .sort((a, b) => (String(b.number) === q) - (String(a.number) === q))
        : [];

    const quantityNumber = Number(quantity);
    const validQuantity = Number.isInteger(quantityNumber) && quantityNumber > 0;

    function selectPart(part) {
        setSelected(part);
        setQuantity('');
        setMessage('');
        setError('');
    }

    async function handleReceive(e) {
        e.preventDefault();
        if (!selected || !validQuantity) return;

        setSaving(true);
        setError('');
        try {
            const result = await receiveDelivery(selected.number, quantityNumber);
            setParts((prev) =>
                prev.map((part) =>
                    part.number === selected.number ? { ...part, quantity: result.quantity_on_hand } : part
                )
            );
            setMessage(
                `Received ${result.quantity_received} × ${selected.description} (Part #${selected.number}). ` +
                    `On hand: ${result.previous_quantity} → ${result.quantity_on_hand}.`
            );
            setSelected(null);
            setQuantity('');
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className={styles.background}>
            <BackButton to="/warehouse/receivingdesk" />
            <h1>Add a Delivery</h1>

            {message && <div className={styles.notice}>{message}</div>}
            {error && <div className={styles.notice}>Error: {error}</div>}

            <div className={styles.packingList}>
                {selected ? (
                    <Form onSubmit={handleReceive}>
                        <h3>Receive Part #{selected.number}</h3>
                        <img
                            src={selected.pictureURL || selected.pictureurl}
                            alt={selected.description}
                            style={{ height: '120px', objectFit: 'contain' }}
                        />
                        <p>
                            <strong>{selected.description}</strong><br />
                            Currently on hand: {selected.quantity ?? 0}
                        </p>
                        <FormFillQuestion
                            question="Quantity Received?"
                            type="number"
                            id="quantityReceived"
                            name="quantityReceived"
                            placeholder="Enter quantity delivered"
                            value={quantity}
                            onChange={(e) => setQuantity(e.target.value)}
                            required
                        />
                        <SimpleButton
                            label={saving ? 'Saving...' : 'Add to Inventory'}
                            type="submit"
                            disabled={!validQuantity || saving}
                        />
                        <SimpleButton label="Cancel" onClick={() => setSelected(null)} disabled={saving} />
                    </Form>
                ) : (
                    <>
                        <FormFillQuestion
                            question="Part Number or Description?"
                            id="partSearch"
                            name="partSearch"
                            placeholder="e.g. 2 or wiper"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />

                        {loading && <p>Loading parts...</p>}
                        {!loading && q && results.length === 0 && <p>No parts match "{query}".</p>}

                        {results.length > 0 && (
                            <>
                                <Table bordered>
                                    <thead>
                                        <tr>
                                            <th>Part #</th>
                                            <th>Description</th>
                                            <th>On Hand</th>
                                            <th></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {results.slice(0, MAX_RESULTS).map((part) => (
                                            <tr key={part.number}>
                                                <td>{part.number}</td>
                                                <td>{part.description}</td>
                                                <td>{part.quantity ?? 0}</td>
                                                <td>
                                                    <SimpleButton label="Select" onClick={() => selectPart(part)} />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                                {results.length > MAX_RESULTS && (
                                    <p>
                                        Showing {MAX_RESULTS} of {results.length} matches. Type more to narrow it down.
                                    </p>
                                )}
                            </>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export default AddDelivery;
