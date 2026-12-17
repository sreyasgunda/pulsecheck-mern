const nodemailer = require('nodemailer');

const sendDownAlert = async (monitor, checkResult) => {
  if (!monitor.alertEmail) return;

  if (!process.env.ALERT_EMAIL_USER || !process.env.ALERT_EMAIL_PASS) {
    console.log(
      `[ALERT SIMULATED -> ${monitor.alertEmail}] ${monitor.name} (${monitor.url}) went DOWN: ${checkResult.errorMessage}`
    );
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.ALERT_EMAIL_USER,
        pass: process.env.ALERT_EMAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: `"PulseCheck Monitor" <${process.env.ALERT_EMAIL_USER}>`,
      to: monitor.alertEmail,
      subject: `🚨 PulseCheck Alert: ${monitor.name} is DOWN`,
      html: `
        <div style="font-family: sans-serif; padding: 16px; border: 1px solid #ef4444; border-radius: 8px;">
          <h2 style="color: #ef4444; margin-top: 0;">Service Down Alert</h2>
          <p><strong>Service:</strong> ${monitor.name}</p>
          <p><strong>URL:</strong> <a href="${monitor.url}">${monitor.url}</a></p>
          <p><strong>Status:</strong> DOWN (Code: ${checkResult.statusCode || 'ERR'})</p>
          <p><strong>Error:</strong> ${checkResult.errorMessage || 'Unreachable'}</p>
          <p><strong>Detected At:</strong> ${new Date(checkResult.checkedAt).toLocaleString()}</p>
        </div>
      `,
    });

    console.log(`Alert email sent to ${monitor.alertEmail} for ${monitor.name}`);
  } catch (err) {
    console.error('Failed to send alert email:', err.message);
  }
};

module.exports = { sendDownAlert };