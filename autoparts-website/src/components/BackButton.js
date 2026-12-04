
import { useNavigate } from 'react-router-dom';
import styles from './BackButton.module.css';

function BackButton({ to }) {
    const navigate = useNavigate();
    return (
        <div className={styles.back_button}>
            <button onClick={() => (to ? navigate(to) : window.history.back())}>&#8592;  <br/> 
                <div className={styles.back_button_text}>
                    Back
                </div>
            </button>
        </div>
    );
}

export default BackButton;