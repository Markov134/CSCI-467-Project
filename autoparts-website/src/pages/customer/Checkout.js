import SimpleButton from '../../components/SimpleButton';
import Form from 'react-bootstrap/Form';
import FormFillQuestion from '../../components/FormFillQuestion';
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import ListGroup from 'react-bootstrap/ListGroup';

function Checkout() {
    return (
        <div className="container py-5">
            <Container>
                <Row className="g-4">
                    <Col md={4}>
                        <FormFillQuestion
                            question="Cardholder Name"
                            type="cardholder"
                            id="formBasicPassword"
                            name="cardholder"
                            placeholder="Enter the name on the card"
                            required
                            helpText="Secure checkout, we will never ask for your password."
                        />
                        <FormFillQuestion
                            question="Card #"
                            type="card #"
                            id="formBasicPassword"
                            name="card #"
                            placeholder="Card #"
                            required
                        />
                        <Form.Group>
                            <div className="d-flex gap-2">
                                <FormFillQuestion
                                    question="Month"
                                    type="month"
                                    id="formBasicPassword"
                                    name="month"
                                    placeholder="Month"
                                    required
                                />
                                <FormFillQuestion
                                    question="Year"
                                    type="year"
                                    id="formBasicPassword"
                                    name="year"
                                    placeholder="Year"
                                    required
                                />
                                <FormFillQuestion
                                    question="Security code"
                                    type="security code"
                                    id="formBasicPassword"
                                    name="security ccode"
                                    placeholder="Security Code"
                                    required
                                />
                            </div>
                        </Form.Group>

                        <Form.Group>
                            < FormFillQuestion
                                question="Email address"
                                type="email"
                                id="formBasicEmail"
                                name="email"
                                placeholder="Enter email"
                                required
                            />
                        </Form.Group>

                        <Form.Group>
                            <FormFillQuestion
                                question="Address"
                                type="address"
                                id="formBasicPassword"
                                name="address"
                                placeholder="Address"
                                required
                            />
                        </Form.Group>

                        <Form.Group>
                            <div className="d-flex gap-2">
                                <FormFillQuestion
                                    question="City"
                                    type="city"
                                    id="formBasicPassword"
                                    name="city"
                                    placeholder="City"
                                    required
                                />
                                <FormFillQuestion
                                    question="State"
                                    type="state"
                                    id="formBasicPassword"
                                    name="state"
                                    placeholder="State"
                                    required
                                />
                            </div>
                        </Form.Group>

                        <Form.Group>
                            <FormFillQuestion
                                question="Zip"
                                type="zip"
                                id="formBasicPassword"
                                name="zip"
                                placeholder="Zip"
                                required
                            />
                            <Form.Check
                                type="checkbox"
                                label="Save my shipping info"
                            />

                            <SimpleButton label={'Pay'}
                                type="Pay"
                            />
                        </Form.Group>
                    </Col>

                    <Col md={8} className="d-flex flex-column">
                        <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                            <ListGroup as="ol" numbered className="g-4">
                                <ListGroup.Item as="li">Item Info, Price, quanitity</ListGroup.Item>
                                <ListGroup.Item as="li">Item Info, Price, quanitity</ListGroup.Item>
                                <ListGroup.Item as="li">Item Info, Price, quanitity</ListGroup.Item>
                                <ListGroup.Item as="li">Item Info, Price, quanitity</ListGroup.Item>
                                <ListGroup.Item as="li">Item Info, Price, quanitity</ListGroup.Item>
                                <ListGroup.Item as="li">Item Info, Price, quanitity</ListGroup.Item>
                                <ListGroup.Item as="li">Item Info, Price, quanitity</ListGroup.Item>
                                <ListGroup.Item as="li">Item Info, Price, quanitity</ListGroup.Item>
                                <ListGroup.Item as="li">Item Info, Price, quanitity</ListGroup.Item>
                                <ListGroup.Item as="li">Item Info, Price, quanitity</ListGroup.Item>
                            </ListGroup>

                        </div>

                        <div className="mt-3 border-top">
                            <p>Shipping: put price</p>
                            <p>State tax: put price</p>
                            <p className="fw-bold">Total Price: put price</p>
                        </div>
                    </Col>
                </Row>

            </Container>
        </div>
    )
}

export default Checkout