import styles from '../../Styles/Styles.module.css';
import { Link } from 'react-router-dom';
import Button from 'react-bootstrap/Button';

function About() {
    return (
        <div className={styles.background}>
            <h1>This is the about us page!</h1>
            <p className="text-align: center; font-size: 24px">
                We are a online company based off in the US.
                We specalize in autoparts services and get them shipped directly to you.
                We value our cutsomer and provide the highest quality parts for them.
                As for the future, we strive to maximize our product quality and provide more customer service.
            </p>
            <Button as={Link} to="/customer" variant="info">Back to customer page</Button>
        </div>
    )
}

export default About
