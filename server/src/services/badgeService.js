const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function safeFilePart(value) {
  return String(value).replace(/[^a-z0-9_-]+/gi, '-').toLowerCase();
}

async function generatePassArtifacts(pass, visitor, appointment) {
  const uploadsRoot = path.join(process.cwd(), 'uploads', 'passes');
  ensureDir(uploadsRoot);

  const qrDataUrl = await QRCode.toDataURL(pass.qrPayload, {
    width: 320,
    margin: 2,
    errorCorrectionLevel: 'M'
  });

  const fileName = `${safeFilePart(pass.passCode)}.pdf`;
  const filePath = path.join(uploadsRoot, fileName);
  const pdfUrl = `/uploads/passes/${fileName}`;

  await new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A6', margin: 24 });
    const stream = fs.createWriteStream(filePath);

    doc.pipe(stream);
    doc.fontSize(18).text('Visitor Pass', { align: 'center' });
    doc.moveDown(0.4);
    doc.fontSize(11).text(`Pass Code: ${pass.passCode}`);
    doc.text(`Visitor: ${visitor.fullName}`);
    doc.text(`Organization: ${appointment.organization}`);
    doc.text(`Host: ${appointment.host?.name || 'Assigned Host'}`);
    doc.text(`Valid Until: ${new Date(pass.validUntil).toLocaleString()}`);
    doc.moveDown(0.6);
    doc.fontSize(9).fillColor('#555').text('Scan the QR code for secure check-in/out.', {
      align: 'center'
    });
    doc.moveDown(0.4);

    const qrImage = qrDataUrl.replace(/^data:image\/png;base64,/, '');
    doc.image(Buffer.from(qrImage, 'base64'), {
      fit: [150, 150],
      align: 'center',
      valign: 'center'
    });
    doc.end();

    stream.on('finish', resolve);
    stream.on('error', reject);
  });

  return { qrDataUrl, pdfUrl, filePath };
}

function buildPassCode() {
  return `VP-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

module.exports = { generatePassArtifacts, buildPassCode };
