import { Outlet, useLocation } from 'react-router-dom';
import BackButton from '../../components/BackButton';
import styles from '../../Styles/Styles.module.css';

function WorkstationPage() {
    const { pathname } = useLocation();
    const backTo = pathname.endsWith('/packitem') ? '/warehouse/workstation/orders' : '/warehouse';

    return (
        <div className={styles.background}>
            <div className={styles.noPrint}>
                <BackButton to={backTo} />
                <h1>Workstation</h1>
            </div>

            <div className={styles.tabContent}>
                <Outlet />
            </div>
        </div>
    );
}

export default WorkstationPage;
