import React, { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import './NavBar.css'

// Define your 5 top-level sections and their nested mega-menu columns
const DEFAULT_MENU_ITEMS = [
    {
        label: 'Home',
        to: '/home',        
    },
    {
        label: 'Customer',
        to: '/customer',
        columns: [
            {
                heading: 'Shop & Browse',
                links: [
                    { label: 'Search Parts', to: '/search' },
                    { label: 'Parts Catalog', to: '/customer' },
                    { label: 'Shopping cart', to: '/cart' },
                    { label: 'Checkout', to: '/checkout' },
                ],
            },
            {
                heading: 'Support',
                links: [
                    { label: 'Return Order', to: '/returnorder' }, 
                ],
            },
        ],
    },
    {
        label: 'Admin',
        to: '/admin',
        columns: [
            {
                heading: 'Price & Order Management',
                links: [
                    { label: 'Dashboard', to: '/admin' },
                    
                ],
            },
            {
                heading: 'Warehouse Management',
                links: [
                    { label: 'Main', to: '/warehouse' },
                    { label: 'Inventory', to: '/warehouse/inventory' },
                    { label: 'Receive Shipment', to: '/warehouse/receivingdesk' },
                    { label: 'Shipping & Labeling', to: '/warehouse/workstation/orders' },
                ],
            },
        ],
    },
    {
        label: 'About',
        to: '/about',               
    },
    {
        label: 'Sign In',
        to: '/signin',
        columns: [
            {
                links: [
                    { label: 'Have an Account?', to: '/signin' },
                    { label: 'Do not have an account?', to: '/register' },
                ],
            },
        ],
    },
]

function NavBar({ menuItems = DEFAULT_MENU_ITEMS, logoLink = '/home' }) {
    const [activeMenu, setActiveMenu] = useState(null)

    const currentDropdown = menuItems.find((item) => item.label === activeMenu)

    return (
        <header
            className="navbar-wrapper"
            onMouseLeave={() => setActiveMenu(null)}
        >
            <nav className="navbar" aria-label="Main Navigation">
                <div className="navbar-container">
                    <Link to={logoLink} onClick={() => setActiveMenu(null)}>
                        <img
                            style={{ width: '100px', height: 'auto', borderRadius: '20%' }}
                            src="/seas_logo.png"
                            alt="Auto Parts Logo"
                            className="navbar-logo"
                        />
                    </Link>

                    <div className="navbar-links">
                        {menuItems.map((item) => (
                            <div
                                key={item.label}
                                className="nav-item"
                                onMouseEnter={() => setActiveMenu(item.label)}
                            >
                                <NavLink
                                    to={item.to}
                                    onClick={() => setActiveMenu(null)}
                                    className={({ isActive }) =>
                                        isActive || activeMenu === item.label
                                            ? 'navbar-link active'
                                            : 'navbar-link'
                                    }
                                >
                                    {item.label}
                                </NavLink>
                            </div>
                        ))}
                    </div>
                </div>
            </nav>

            {currentDropdown && currentDropdown.columns && (
                <div className="mega-menu">
                    <div className="mega-menu-container">
                        {currentDropdown.columns.map((column) => (
                            <div key={column.heading} className="mega-menu-column">
                                <h4 className="mega-menu-heading">{column.heading}</h4>
                                <ul className="mega-menu-list">
                                    {column.links.map((sublink) => (
                                        <li key={sublink.to}>
                                            <Link
                                                to={sublink.to}
                                                className="mega-menu-link"
                                                onClick={() => setActiveMenu(null)}
                                            >
                                                {sublink.label}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </header>
    )
}

export default NavBar
