const nodemailer = require('nodemailer');

const FROM = process.env.EMAIL_FROM || 'SEAS Auto Parts <orders@seas-autoparts.test>';

let transporterPromise = null;

async function createTransporter() {
    if (process.env.SMTP_HOST) {
        const port = Number(process.env.SMTP_PORT) || 587;
        return nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port,
            secure: port === 465,
            auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        });
    }

    const account = await nodemailer.createTestAccount();
    console.log(`Emails go to an Ethereal test inbox (${account.user}), not to real people.`);
    return nodemailer.createTransport({
        host: account.smtp.host,
        port: account.smtp.port,
        secure: account.smtp.secure,
        auth: { user: account.user, pass: account.pass },
    });
}

function getTransporter() {
    if (!transporterPromise) {
        transporterPromise = createTransporter().catch((err) => {
            transporterPromise = null;
            throw err;
        });
    }
    return transporterPromise;
}

async function sendEmail(to, subject, text) {
    const transporter = await getTransporter();
    const info = await transporter.sendMail({ from: FROM, to, subject, text });
    const previewUrl = nodemailer.getTestMessageUrl(info) || null;
    if (previewUrl) console.log(`Email "${subject}" preview: ${previewUrl}`);
    return previewUrl;
}

function dollars(value) {
    return `$${Number(value).toFixed(2)}`;
}

function orderEmail(type, order, items) {
    const itemLines = items
        .map((item) => `  ${item.quantity} x ${item.description}  ${dollars(item.quantity * Number(item.unit_price))}`)
        .join('\n');

    const address = `${order.street}\n${order.city}, ${order.state} ${order.zip}`;

    const summary = [
        'Items:',
        itemLines,
        '',
        `Subtotal: ${dollars(order.subtotal)}`,
        `Shipping & Handling: ${dollars(order.shipping_charge)}`,
        `Total: ${dollars(order.total)}`,
    ].join('\n');

    if (type === 'shipped') {
        return {
            subject: `Your order #${order.id} has shipped`,
            text: [
                `Hi ${order.customer_name},`,
                '',
                `Good news: your order #${order.id} has shipped and is on its way to:`,
                '',
                address,
                '',
                summary,
                '',
                'Thank you for shopping with SEAS Auto Parts!',
            ].join('\n'),
        };
    }

    return {
        subject: `Order #${order.id} confirmed`,
        text: [
            `Hi ${order.customer_name},`,
            '',
            `Thank you for your order! Your payment was authorized (authorization #${order.authorization_number}), and order #${order.id} will be packed and shipped to:`,
            '',
            address,
            '',
            summary,
            '',
            'We will email you again when it ships.',
            '',
            'SEAS Auto Parts',
        ].join('\n'),
    };
}

module.exports = { sendEmail, orderEmail };
