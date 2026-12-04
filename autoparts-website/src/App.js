import './App.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import { homeLinks, customerLinks, adminLinks, warehouseLinks } from './components/navLinks';
import CustomerPage from './pages/customer/CustomerPage';
import Search from './pages/customer/Search';
import Register from './pages/customer/Register';
import AdminPage from './pages/admin/AdminPage';
import ReturnsOrders from './pages/customer/ReturnsOrders';
import About from './pages/home/About';
import Cart from './pages/customer/Cart';
import WarehousePage from './pages/warehouse/WarehousePage';
import ReceivingDeskPage from './pages/warehouse/ReceivingDeskPage';
import Checkout from './pages/customer/Checkout';
import WorkstationPage from './pages/warehouse/WorkstationPage';
import HomePage from './pages/home/HomePage.js';
import LoginPage from './pages/login/LoginPage.js';
import SignIn from './pages/customer/SignIn.js';
import Orders from './pages/warehouse_tasks/Orders';
import PackItem from './pages/warehouse_tasks/PackItem';
import PrintPacking from './pages/warehouse_tasks/PrintPackingLists';
import RequestItem from './pages/warehouse_tasks/RequestItems';
import AddDelivery from './pages/warehouse/recievingdesk_tasks/AddDelivery';
import styles from './Styles/Styles.module.css';

function App() {
  return (
    <BrowserRouter>
      <div className={styles.App}>
        <Routes>
          { }
          <Route path="/" element={<LoginPage />} />

          <Route element={<Layout links={homeLinks} />}>
            <Route path="/home" element={<HomePage />} />
          </Route>

          <Route element={<Layout links={customerLinks} />}>
            <Route path="/customer" element={<CustomerPage />} />
            <Route path="/about" element={<About />} />
            <Route path="/returnorder" element={<ReturnsOrders />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/signin" element={<SignIn />} />
            <Route path="/register" element={<Register />} />
            <Route path="/search" element={<Search />} />
            <Route path="checkout" element={<Checkout />} />
          </Route>

          <Route element={<Layout links={adminLinks} />}>
            <Route path="/admin" element={<AdminPage />} />
          </Route>

          <Route element={<Layout links={warehouseLinks} />}>
            <Route path="/warehouse" element={<WarehousePage />} />
            <Route path="/warehouse/receivingdesk" element={<ReceivingDeskPage />} />
            <Route path="/warehouse/receivingdesk/adddelivery" element={<AddDelivery />} />
            <Route path="/warehouse/workstation" element={<WorkstationPage />}>
              <Route index element={<Navigate to="orders" replace />} />
              <Route path="orders" element={<Orders />} />
              <Route path="printpacking" element={<PrintPacking />} />
              <Route path="packitem" element={<PackItem />} />
              <Route path="requestitems" element={<RequestItem />} />
            </Route>
          </Route>
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
