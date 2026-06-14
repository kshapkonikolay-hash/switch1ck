const express = require('express');
const fetch = require('node-fetch');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 3000;
const PAYPAL_MODE = process.env.PAYPAL_MODE || 'sandbox';
const PAYPAL_BUSINESS = process.env.PAYPAL_BUSINESS_EMAIL || 'kshapkonikolay@gmail.com';
const PAYPAL_VERIFY_URL = PAYPAL_MODE === 'sandbox'
  ? 'https://ipnpb.sandbox.paypal.com/cgi-bin/webscr'
  : 'https://ipnpb.paypal.com/cgi-bin/webscr';

const PUBLIC_BASE_URL = process.env.PUBLIC_BASE_URL || null; // e.g. https://example.com
const SMTP_HOST = process.env.SMTP_HOST || null;
const SMTP_PORT = process.env.SMTP_PORT || null;
const SMTP_USER = process.env.SMTP_USER || null;
const SMTP_PASS = process.env.SMTP_PASS || null;
const FROM_EMAIL = process.env.FROM_EMAIL || `no-reply@${(process.env.HOSTNAME||'local')}`;
const ADMIN_SECRET = process.env.ADMIN_SECRET || null; // set to view tokens at /admin/tokens?secret=...

let mailer = null;
if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
  mailer = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465, // true for 465, false for other ports
    auth: { user: SMTP_USER, pass: SMTP_PASS }
  });
  console.log('Mailer configured');
} else {
  console.log('Mailer not configured — emails will not be sent. Set SMTP_HOST/SMTP_USER/SMTP_PASS to enable.');
}

const DATA_FILE = path.join(__dirname, 'downloads.json');
const ASSETS_DIR = path.join(__dirname, 'assets');

app.use(express.static(path.join(__dirname)));
app.use('/assets', express.static(path.join(__dirname, 'assets')));
app.use('/minecraft-pack', express.static(path.join(__dirname, 'minecraft-pack')));
app.use('/ipn', express.raw({ type: 'application/x-www-form-urlencoded' }));

app.post('/ipn', async (req, res) => {
  // Acknowledge receipt immediately
  res.status(200).send('OK');

  const raw = req.body.toString();
  const verifyBody = 'cmd=_notify-validate&' + raw;

  try {
    const r = await fetch(PAYPAL_VERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: verifyBody,
    });
    const text = await r.text();

    if (text === 'VERIFIED') {
      const params = new URLSearchParams(raw);
      const payment_status = params.get('payment_status');
      const receiver_email = params.get('receiver_email') || params.get('business');
      const payer_email = params.get('payer_email');

      if (payment_status === 'Completed' && receiver_email === PAYPAL_BUSINESS) {
        // generate one-time token and map to file
        const token = uuidv4();
        const fileName = 'visuals.zip';
        const filePath = path.join(ASSETS_DIR, fileName);

        let db = {};
        try { db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8') || '{}'); } catch (e) {}

        db[token] = { file: fileName, email: payer_email, created: Date.now() };
        fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));

        if (fs.existsSync(filePath)) {
          console.log('IPN VERIFIED — token created for', payer_email, token);

          // send email with download link if mailer configured and PUBLIC_BASE_URL available
          const base = PUBLIC_BASE_URL || (PAYPAL_MODE==='sandbox' ? null : null);
          const downloadUrl = base ? `${base.replace(/\/$/,'')}/download/${token}` : `/download/${token}`;

          if (mailer && PUBLIC_BASE_URL) {
            const mail = {
              from: FROM_EMAIL,
              to: payer_email,
              subject: 'Ваши визуалы — BurmaldaVizuals',
              text: `Спасибо за покупку! Ссылка для скачивания: ${downloadUrl}`,
              html: `<p>Спасибо за покупку!</p><p>Ссылка для скачивания: <a href="${downloadUrl}">${downloadUrl}</a></p>`
            };
            mailer.sendMail(mail).then(info=>{
              console.log('Download email sent to', payer_email, info.messageId);
            }).catch(err=>{
              console.error('Error sending email:', err);
            });
          } else {
            console.log('Mailer not configured or PUBLIC_BASE_URL missing. Token saved — provide link manually:', token);
          }
        } else {
          console.warn('IPN VERIFIED but file missing:', filePath, 'token saved for', payer_email);
        }
      } else {
        console.log('IPN received but not completed or receiver mismatch', payment_status, receiver_email);
      }
    } else {
      console.warn('IPN NOT VERIFIED:', text);
    }
  } catch (err) {
    console.error('Error verifying IPN:', err);
  }
});

app.get('/download/:token', (req, res) => {
  const token = req.params.token;
  let db = {};
  try { db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8') || '{}'); } catch (e) {}

  const entry = db[token];
  if (!entry) return res.status(404).send('Ссылка недействительна или истекла');

  const filePath = path.join(ASSETS_DIR, entry.file);
  if (!fs.existsSync(filePath)) return res.status(404).send('Файл отсутствует');

  res.download(filePath, entry.file, (err) => {
    if (!err) {
      // Optionally invalidate token after download
      delete db[token];
      fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
    }
  });
});

// Admin endpoint to list tokens (requires ADMIN_SECRET query param)
app.get('/admin/tokens', (req, res) => {
  if (!ADMIN_SECRET) return res.status(403).send('Admin not configured');
  if (req.query.secret !== ADMIN_SECRET) return res.status(401).send('Unauthorized');
  let db = {};
  try { db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8') || '{}'); } catch (e) {}
  res.json(db);
});

app.listen(PORT, '0.0.0.0', () => {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  for (const name of Object.keys(interfaces)) {
    for (const net of interfaces[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        addresses.push(net.address);
      }
    }
  }
  console.log(`Server listening on http://0.0.0.0:${PORT}`);
  if (addresses.length) {
    addresses.forEach(addr => console.log(`Accessible on http://${addr}:${PORT}`));
  }
  if (!addresses.length) {
    console.log('No non-localhost network addresses found. Use localhost or configure your firewall.');
  }
});
