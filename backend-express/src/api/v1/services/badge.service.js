// src/api/v1/services/badge.service.js
import QRCode from 'qrcode';
import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class BadgeService {
  constructor() {
    this.badgeTemplate = null;
  }

  async generateQRCode(data) {
    try {
      const tempDir = path.join(__dirname, '../../uploads/temp');
      if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
      }
      const qrCodePath = path.join(tempDir, `qr_${Date.now()}.png`);
      await QRCode.toFile(qrCodePath, data, {
        width: 200,
        margin: 2,
        color: {
          dark: '#010B40',
          light: '#FFFFFF',
        },
      });
      return qrCodePath;
    } catch (error) {
      console.error('QR Code generation failed:', error);
      return null;
    }
  }

  async generateMemberBadge(memberData) {
    const tempDir = path.join(__dirname, '../../uploads/temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    const badgePath = path.join(tempDir, `badge_${memberData.badgeNumber}.pdf`);
    const doc = new PDFDocument({ size: [400, 600], margin: 20 });
    const stream = fs.createWriteStream(badgePath);
    
    doc.pipe(stream);
    
    // Background
    doc.rect(0, 0, 400, 600).fill('#010B40');
    
    // White card
    doc.rect(20, 20, 360, 560).fill('#FFFFFF');
    
    // Header
    doc.fillColor('#010B40')
      .fontSize(18)
      .font('Helvetica-Bold')
      .text('YOUTH COMPUTING', 40, 50, { align: 'center', width: 320 });
    
    doc.fontSize(12)
      .font('Helvetica')
      .text('Carte de Membre', 40, 80, { align: 'center', width: 320 });
    
    doc.moveTo(40, 100)
      .lineTo(360, 100)
      .strokeColor('#F13544')
      .lineWidth(2)
      .stroke();
    
    // Member info
    doc.fontSize(14)
      .font('Helvetica-Bold')
      .text(memberData.name, 40, 120, { align: 'center', width: 320 });
    
    doc.fontSize(10)
      .font('Helvetica')
      .text(`Badge #: ${memberData.badgeNumber}`, 40, 145, { align: 'center', width: 320 });
    
    doc.text(`Membre depuis: ${new Date(memberData.joinedAt).toLocaleDateString()}`, 40, 165, { align: 'center', width: 320 });
    
    // Generate and add QR code
    const qrData = JSON.stringify({
      badgeNumber: memberData.badgeNumber,
      name: memberData.name,
      email: memberData.email,
      validUntil: memberData.expiresAt,
    });
    
    const qrPath = await this.generateQRCode(qrData);
    if (qrPath) {
      doc.image(qrPath, 100, 200, { width: 200, height: 200 });
    }
    
    // Footer
    doc.fontSize(8)
      .font('Helvetica')
      .text('Cette carte est valable pour 1 an à compter de la date d\'adhésion', 40, 430, { align: 'center', width: 320 });
    
    doc.text('Youth Computing - Inclusion, Innovation, Solidarité', 40, 450, { align: 'center', width: 320 });
    
    // Signature line
    doc.moveTo(40, 500)
      .lineTo(200, 500)
      .stroke();
    doc.fontSize(8).text('Signature du membre', 40, 505);
    
    doc.moveTo(240, 500)
      .lineTo(360, 500)
      .stroke();
    doc.fontSize(8).text('Cachet de l\'association', 240, 505);
    
    doc.end();
    
    return new Promise((resolve) => {
      stream.on('finish', () => resolve(badgePath));
    });
  }

  async generateCertificate(participantData) {
    const tempDir = path.join(__dirname, '../../uploads/temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    const certPath = path.join(tempDir, `cert_${participantData.registrationNumber}.pdf`);
    const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 50 });
    const stream = fs.createWriteStream(certPath);
    
    doc.pipe(stream);
    
    // Border
    doc.rect(50, 50, 742, 520).strokeColor('#010B40').lineWidth(3).stroke();
    doc.rect(55, 55, 732, 510).strokeColor('#F13544').lineWidth(1).stroke();
    
    // Title
    doc.fillColor('#010B40')
      .fontSize(36)
      .font('Helvetica-Bold')
      .text('CERTIFICAT DE PARTICIPATION', 50, 120, { align: 'center' });
    
    doc.fontSize(18)
      .font('Helvetica')
      .text('Ce certificat est décerné à', 50, 200, { align: 'center' });
    
    doc.fontSize(28)
      .font('Helvetica-Bold')
      .text(participantData.userName, 50, 250, { align: 'center' });
    
    doc.fontSize(14)
      .font('Helvetica')
      .text(`Pour avoir complété avec succès la formation: ${participantData.formationTitle}`, 50, 320, { align: 'center' });
    
    doc.fontSize(12)
      .text(`Date: ${new Date(participantData.completionDate).toLocaleDateString()}`, 50, 380, { align: 'center' });
    
    doc.fontSize(10)
      .text(`Numéro d'enregistrement: ${participantData.registrationNumber}`, 50, 420, { align: 'center' });
    
    // Signatures
    doc.fontSize(10)
      .text('Le Président', 150, 480)
      .text('Youth Computing', 150, 495);
    
    doc.text('Le Formateur', 550, 480)
      .text(participantData.instructorName || '___________________', 550, 495);
    
    doc.end();
    
    return new Promise((resolve) => {
      stream.on('finish', () => resolve(certPath));
    });
  }

  async generateDigitalBadge(memberData) {
    const tempDir = path.join(__dirname, '../../uploads/temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    const badgeImagePath = path.join(tempDir, `digital_badge_${memberData.badgeNumber}.png`);
    
    // Create SVG badge
    const svg = `
      <svg width="400" height="400" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="400" fill="#010B40" rx="20"/>
        <rect x="10" y="10" width="380" height="380" fill="white" rx="15"/>
        <text x="200" y="60" text-anchor="middle" fill="#010B40" font-size="20" font-weight="bold">YOUTH COMPUTING</text>
        <text x="200" y="90" text-anchor="middle" fill="#F13544" font-size="14">MEMBER</text>
        <text x="200" y="140" text-anchor="middle" fill="#010B40" font-size="18" font-weight="bold">${memberData.name}</text>
        <text x="200" y="170" text-anchor="middle" fill="#666" font-size="12">${memberData.badgeNumber}</text>
        <rect x="100" y="190" width="200" height="100" fill="#f0f0f0" rx="5"/>
        <text x="200" y="300" text-anchor="middle" fill="#010B40" font-size="10">Valid until: ${new Date(memberData.expiresAt).toLocaleDateString()}</text>
        <text x="200" y="320" text-anchor="middle" fill="#010B40" font-size="10">${new Date(memberData.joinedAt).toLocaleDateString()}</text>
      </svg>
    `;
    
    await sharp(Buffer.from(svg))
      .png()
      .toFile(badgeImagePath);
    
    return badgeImagePath;
  }

  cleanup(badgePath) {
    if (fs.existsSync(badgePath)) {
      fs.unlinkSync(badgePath);
    }
  }
}

export default new BadgeService();