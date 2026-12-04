import { NavLink, Outlet } from 'react-router-dom';
import BackButton from '../../components/BackButton';
import styles from '../../Styles/Styles.module.css';

const workstationTasks = [
    { label: 'Orders', to: 'orders' },
    { label: 'Print Packing Lists', to: 'printpacking' },
    { label: 'Pack Item', to: 'packitem' },
    { label: 'Request Items', to: 'requestitems' },
];

function WorkstationPage() {
    return (
        <div className={styles.background}>
            <div className={styles.noPrint}>
                <BackButton />
                <h1>Workstation</h1>

                <div className={styles.NavLinks}>
                    {workstationTasks.map((task) => (
                        <NavLink key={task.to} to={task.to} className="navbar-link">
                            {task.label}
                        </NavLink>
                    ))}
                </div>
            </div>

            <div className={styles.tabContent}>
                <Outlet />
            </div>
        </div>
    );
}

export default WorkstationPage;
