import { useCallback, useEffect, useState } from 'react';
import Badge from 'react-bootstrap/Badge';
import Form from 'react-bootstrap/Form';
import Table from 'react-bootstrap/Table';
import styles from '../../Styles/Styles.module.css';
import BackButton from '../../components/BackButton';
import SimpleButton from '../../components/SimpleButton';
import { getParts, getTable, updateRows } from '../../api';

const LOW_STOCK_MAX = 5;

const STATUSES = {
    out: { label: 'Out of Stock', bg: 'danger' },
    low: { label: 'Low Stock', bg: 'warning', text: 'dark' },
    in: { label: 'In Stock', bg: 'success' },
};

function stockStatus(quantity) {
    if (quantity <= 0) return 'out';
    if (quantity <= LOW_STOCK_MAX) return 'low';
    return 'in';
}

const STATUS_ORDER = { out: 0, low: 1, in: 2 };

function byStatus(a, b) {
    const statusDiff = STATUS_ORDER[stockStatus(a.quantity)] - STATUS_ORDER[stockStatus(b.quantity)];
    return statusDiff || a.number - b.number;
}

async function fetchInventory() {
    try {
        const parts = await getParts();
        return {
            legacyDown: false,
            rows: parts.map((part) => ({
                number: part.number,
                description: part.description,
                price: part.price,
                quantity: Number(part.quantity ?? 0),
            })),
        };
    } catch {
        const stock = await getTable('inventory');
        return {
            legacyDown: true,
            rows: stock.map((row) => ({
                number: row.part_number,
                description: '',
                price: null,
                quantity: Number(row.quantity_on_hand),
            })),
        };
    }
}

function csvField(value) {
    const text = value === null || value === undefined ? '' : String(value);
    return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function toCsv(rows) {
    const header = ['Part Number', 'Description', 'Available Quantity', 'Unit Price'];
    const lines = rows.map((row) => [
        row.number,
        row.description,
        row.quantity,
        row.price === null ? '' : Number(row.price).toFixed(2),
    ]);
    return [header, ...lines].map((line) => line.map(csvField).join(',')).join('\r\n');
}

function downloadFile(filename, text) {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

function Inventory() {
    const [rows, setRows] = useState([]);
    const [legacyDown, setLegacyDown] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filter, setFilter] = useState('all');
    const [editing, setEditing] = useState(null);
    const [editValue, setEditValue] = useState('');
    const [saving, setSaving] = useState(false);
    const [exporting, setExporting] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const result = await fetchInventory();
            setRows(result.rows.sort((a, b) => a.number - b.number));
            setLegacyDown(result.legacyDown);
            return result.rows;
        } catch (err) {
            setError(`Could not load inventory: ${err.message}`);
            return null;
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    async function handleExport() {
        setExporting(true);
        const current = await load();
        setExporting(false);
        if (!current) return;
        const date = new Date().toISOString().slice(0, 10);
        downloadFile(`inventory-${date}.csv`, toCsv(current));
    }

    function startEdit(row) {
        setEditing(row.number);
        setEditValue(String(row.quantity));
        setError('');
    }

    const editNumber = Number(editValue);
    const validEdit = editValue !== '' && Number.isInteger(editNumber) && editNumber >= 0;

    async function saveEdit(partNumber) {
        if (!validEdit) return;
        setSaving(true);
        setError('');
        try {
            const [updated] = await updateRows('inventory', { part_number: partNumber }, {
                quantity_on_hand: editNumber,
                updated_at: new Date().toISOString(),
            });
            setRows((prev) =>
                prev.map((row) =>
                    row.number === partNumber ? { ...row, quantity: Number(updated.quantity_on_hand) } : row
                )
            );
            setEditing(null);
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    const shown = rows
        .filter((row) => filter === 'all' || stockStatus(row.quantity) === filter)
        .sort(byStatus);

    return (
        <div className={styles.background}>
            <BackButton to="/warehouse" />
            <h1>Inventory</h1>

            {legacyDown && (
                <div className={styles.notice}>
                    The legacy product database is unreachable, so descriptions and prices are missing.
                    Quantities and stock levels come from our database and are current.
                </div>
            )}
            {error && <div className={styles.notice}>Error: {error}</div>}

            <div className={styles.packingList} style={{ maxWidth: '1000px' }}>
                <div className="d-flex gap-2 align-items-center mb-3">
                    <Form.Select value={filter} onChange={(e) => setFilter(e.target.value)} style={{ maxWidth: '220px' }}>
                        <option value="all">All products</option>
                        <option value="out">Out of Stock only</option>
                        <option value="low">Low Stock only</option>
                        <option value="in">In Stock only</option>
                    </Form.Select>
                    <SimpleButton
                        label={exporting ? 'Exporting...' : 'Export CSV'}
                        onClick={handleExport}
                        disabled={loading || exporting}
                    />
                </div>

                {loading && <p>Loading inventory...</p>}
                {!loading && shown.length === 0 && <p>No products match this filter.</p>}

                {shown.length > 0 && (
                    <Table bordered>
                        <thead>
                            <tr>
                                <th>Part #</th>
                                <th>Description</th>
                                <th>Unit Price</th>
                                <th>Available</th>
                                <th>Status</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {shown.map((row) => {
                                const status = STATUSES[stockStatus(row.quantity)];
                                const isEditing = editing === row.number;
                                return (
                                    <tr key={row.number}>
                                        <td>{row.number}</td>
                                        <td>{row.description}</td>
                                        <td>{row.price === null ? '' : `$${Number(row.price).toFixed(2)}`}</td>
                                        <td>
                                            {isEditing ? (
                                                <Form.Control
                                                    type="number"
                                                    min="0"
                                                    value={editValue}
                                                    onChange={(e) => setEditValue(e.target.value)}
                                                    style={{ maxWidth: '100px' }}
                                                />
                                            ) : (
                                                row.quantity
                                            )}
                                        </td>
                                        <td>
                                            <Badge bg={status.bg} text={status.text}>{status.label}</Badge>
                                        </td>
                                        <td>
                                            {isEditing ? (
                                                <>
                                                    <SimpleButton
                                                        label={saving ? 'Saving...' : 'Save'}
                                                        onClick={() => saveEdit(row.number)}
                                                        disabled={!validEdit || saving}
                                                    />
                                                    <SimpleButton label="Cancel" onClick={() => setEditing(null)} disabled={saving} />
                                                </>
                                            ) : (
                                                <SimpleButton label="Edit" onClick={() => startEdit(row)} />
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </Table>
                )}
            </div>
        </div>
    );
}

export default Inventory;
