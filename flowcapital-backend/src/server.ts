import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';

dotenv.config();

// import serverless from 'serverless-http';

const app = express();
/* WebSockets disabled for serverless Netlify compatibility
import http from 'http';
import { Server } from 'socket.io';
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
app.set('io', io);
*/

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
import morgan from 'morgan';
app.use(morgan('dev'));

import authRoutes from './routes/auth';
import invoiceRoutes from './routes/invoices';
import riskRoutes from './routes/risk';
import marketplaceRoutes from './routes/marketplace';
import paymentRoutes from './routes/payment';
import analyticsRoutes from './routes/analytics';
import erpRoutes from './routes/erp';
import kycRoutes from './routes/kyc';
import defiRoutes from './routes/defi';
import userRoutes from './routes/user';
import reportRoutes from './routes/reports';
import adminRoutes from './routes/admin';
import { sendMail } from './utils/mail';

// Basic health check endpoint
app.get('/', (req: Request, res: Response) => {
  res.json({ 
    message: 'FlowCapital Backend API is running', 
    endpoints: [
      '/health',
      '/api/auth',
      '/api/invoices',
      '/api/risk',
      '/api/marketplace',
      '/api/payment',
      '/api/analytics',
      '/api/erp',
      '/api/kyc',
      '/api/defi',
      '/api/admin',
      '/api/contact'
    ]
  });
});

app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/risk', riskRoutes);
app.use('/api/marketplace', marketplaceRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/erp', erpRoutes);
app.use('/api/kyc', kycRoutes);
app.use('/api/defi', defiRoutes);
app.use('/api/user', userRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/admin', adminRoutes);

app.post('/api/contact', async (req: Request, res: Response) => {
  try {
    const { firstName, lastName, email, role, message } = req.body;
    if (!firstName || !email || !message) {
      return res.status(400).json({ error: 'First name, email, and message are required' });
    }

    const emailHtml = `
      <div style="font-family: sans-serif; max-w: 600px; margin: 0 auto; padding: 25px; border: 1px solid #e2e8f0; border-radius: 16px; background: #ffffff;">
        <h2 style="color: #0284c7; margin-bottom: 16px;">New Contact Inquiry Received</h2>
        <p style="color: #334155; font-size: 15px; line-height: 1.6;">A visitor has submitted an inquiry on FlowCapital:</p>
        <div style="padding: 15px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 14px; margin-bottom: 20px;">
          <table style="width: 100%;">
            <tr>
              <td style="font-weight: bold; width: 120px; padding: 5px 0;">Name:</td>
              <td>${firstName} ${lastName || ''}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 5px 0;">Email:</td>
              <td>${email}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 5px 0;">Role/Identity:</td>
              <td>${role}</td>
            </tr>
          </table>
        </div>
        <h4 style="margin-bottom: 8px;">Message Content:</h4>
        <div style="padding: 15px; background: #fafafa; border-radius: 8px; font-style: italic; white-space: pre-wrap; font-size: 14px; color: #475569;">
          ${message}
        </div>
      </div>
    `;

    // Send notification mail to support
    await sendMail('support@flowcapital.finance', `New Inquiry from ${firstName} (${role})`, emailHtml);

    // Send confirmation copy to user
    const autoReplyHtml = `
      <div style="font-family: sans-serif; max-w: 500px; margin: 0 auto; padding: 25px; border: 1px solid #e2e8f0; border-radius: 16px; background: #ffffff;">
        <h2 style="color: #0d9488; margin-bottom: 16px; font-weight: 800;">FlowCapital Support</h2>
        <p style="color: #334155; font-size: 15px; line-height: 1.6;">Hello ${firstName},</p>
        <p style="color: #334155; font-size: 15px; line-height: 1.6;">Thank you for contacting FlowCapital. We have successfully received your inquiry regarding <strong>${role}</strong> operations.</p>
        <p style="color: #334155; font-size: 15px; line-height: 1.6;">One of our liquidity framework specialists will review your message and get back to you within 24 business hours.</p>
        <div style="padding: 15px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 13px; font-style: italic; margin-top: 15px;">
          "Your message is queued for review by the FlowCapital Support Team."
        </div>
      </div>
    `;
    await sendMail(email, `Thank you for contacting FlowCapital Support`, autoReplyHtml);

    res.status(200).json({ success: true, message: 'Message sent successfully' });
  } catch (error) {
    console.error('Contact submission error:', error);
    res.status(500).json({ error: 'Server error processing inquiry' });
  }
});

/*
io.on('connection', (socket) => {
  console.log('WS Client connected:', socket.id);
  socket.on('disconnect', () => console.log('WS Client disconnected:', socket.id));
});
*/

import { bootstrapAdmin } from './utils/bootstrap';

if (process.env.NETLIFY || process.env.LAMBDA_TASK_ROOT) {
  // module.exports.handler = serverless(app);
} else {
  const server = app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

