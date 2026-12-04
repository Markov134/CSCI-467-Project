import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import SimpleButton from '../../components/SimpleButton';
import Form from 'react-bootstrap/Form';
import FormFillQuestion from '../../components/FormFillQuestion';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';

function SignIn() {
    const navigate = useNavigate();
    const location = useLocation();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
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
            const res = await fetch('/api/auth/signin', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: email.trim(),
                    password,
                    rememberMe
                }),
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                setError(data.message || 'Invalid email or password.');
                return;
            }

            const userObj = data.user || { email: email.trim() };
            localStorage.setItem('seas_user', JSON.stringify(userObj));

            navigate(location.state?.from || '/customer');
        } catch {
            setError('Could not reach the server. Try again.');
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="container py-5" style={{ maxWidth: '420px' }}>
            <h1>Sign In</h1>

            {error && <Alert variant="danger">{error}</Alert>}
            <Form onSubmit={handleSubmit}>

                < FormFillQuestion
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
                <Form.Group className="mb-3" controlId="formBasicCheckbox">
                    <Form.Check
                        type="checkbox"
                        label="Remember Me"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                    />
                </Form.Group>
                <SimpleButton label={submitting ? 'Signing in...' : 'Submit'}
                    type="submit"
                    disabled={submitting}
                />
            </Form >

            <div className="mt-3 d-flex justify-content-between">
                <Button as={Link} to="/register" variant="info">Register</Button>
                <Button as={Link} to="/customer" variant="info">Back to store</Button>
            </div>
        </div >
    )
}

export default SignIn
