import './SimpleButton.css';
import Button from 'react-bootstrap/Button';

function SimpleButton({ label, onClick, type = 'button', disabled = false }) {
  return (
    <Button className="simple-button" type={type} onClick={onClick} disabled={disabled}>
      {label}
    </Button>
  );
}

export default SimpleButton;
