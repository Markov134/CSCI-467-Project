import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SimpleButton from '../../components/SimpleButton';
import Form from 'react-bootstrap/Form';
import FormFillQuestion from '../../components/FormFillQuestion';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';

function Register() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');

        if (!email.trim() || !password) {
            setError('Enter both your email and password.');
            return;
        }

        setSubmitting(true);
        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: email.trim(),
                    password
                }),
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                setError(data.message || 'Could not create account.');
                return;
            }

            navigate('/signin');
        } catch {
            setError('Could not reach the server. Try again.');
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="container py-5" style={{ maxWidth: '420px' }}>
            <h1>Register</h1>

            {error && <Alert variant="danger">{error}</Alert>}
            <Form onSubmit={handleSubmit}>
                <FormFillQuestion
                    question="Email address"
                    type="email"
                    id="formBasicEmail"
                    name="email"
                    placeholder="Enter email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    helpText="We'll never share your email with anyone else."
                />
                <FormFillQuestion
                    question="Password"
                    type="password"
                    id="formBasicPassword"
                    name="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
                <SimpleButton
                    label={submitting ? 'Registering...' : 'Register'}
                    type="submit"
                    disabled={submitting}
                />
            </Form>

            <div className="mt-3 d-flex justify-content-between">
                <Button as={Link} to="/signin" variant="info">Sign In</Button>
                <Button as={Link} to="/customer" variant="info">Back to store</Button>
            </div>
        </div>
    );
}

export default Register