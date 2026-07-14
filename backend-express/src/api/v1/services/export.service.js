// src/api/v1/services/export.service.js
import { Parser as Json2CsvParser } from 'json2csv';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class ExportService {
  constructor() {
    this.json2csvParser = new Json2CsvParser({});
  }

  async exportToCSV(data, filename, fields = null) {
    const tempDir = path.join(__dirname, '../../uploads/temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    const parser = fields ? new Json2CsvParser({ fields }) : this.json2csvParser;
    const csv = parser.parse(data);
    
    const filePath = path.join(tempDir, `${filename}.csv`);
    fs.writeFileSync(filePath, csv);
    
    return filePath;
  }

  async exportToExcel(data, filename, sheetName = 'Sheet1') {
    const tempDir = path.join(__dirname, '../../uploads/temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(sheetName);
    
    if (data.length > 0) {
      // Add headers
      const headers = Object.keys(data[0]);
      worksheet.addRow(headers);
      
      // Style headers
      const headerRow = worksheet.getRow(1);
      headerRow.font = { bold: true };
      headerRow.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' },
      };
      
      // Add data
      data.forEach(item => {
        const row = headers.map(header => item[header]);
        worksheet.addRow(row);
      });
      
      // Auto-size columns
      worksheet.columns.forEach(column => {
        let maxLength = 0;
        column.eachCell({ includeEmpty: true }, cell => {
          const columnLength = cell.value ? cell.value.toString().length : 10;
          if (columnLength > maxLength) maxLength = columnLength;
        });
        column.width = Math.min(maxLength + 2, 50);
      });
    }
    
    const filePath = path.join(tempDir, `${filename}.xlsx`);
    await workbook.xlsx.writeFile(filePath);
    
    return filePath;
  }

  async exportRegistrationsToPDF(registrations, formationTitle) {
    const tempDir = path.join(__dirname, '../../uploads/temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    const filePath = path.join(tempDir, `registrations_${Date.now()}.pdf`);
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(filePath);
    
    doc.pipe(stream);
    
    // Header
    doc.fontSize(20)
      .text('Youth Computing - Liste des Inscriptions', { align: 'center' })
      .moveDown();
    
    doc.fontSize(14)
      .text(`Formation: ${formationTitle}`, { align: 'center' })
      .moveDown();
    
    doc.fontSize(10)
      .text(`Date d'export: ${new Date().toLocaleDateString()}`, { align: 'center' })
      .moveDown(2);
    
    // Table headers
    const tableTop = doc.y;
    doc.font('Helvetica-Bold');
    doc.text('Nom', 50, tableTop);
    doc.text('Email', 150, tableTop);
    doc.text('Téléphone', 280, tableTop);
    doc.text('Statut', 380, tableTop);
    doc.text('Date', 450, tableTop);
    
    doc.moveTo(50, tableTop + 15)
      .lineTo(550, tableTop + 15)
      .stroke();
    
    // Table rows
    doc.font('Helvetica');
    let y = tableTop + 30;
    
    registrations.forEach(reg => {
      if (y > 750) {
        doc.addPage();
        y = 50;
      }
      
      doc.text(reg.userName, 50, y);
      doc.text(reg.userEmail, 150, y);
      doc.text(reg.userPhone || '-', 280, y);
      doc.text(reg.status, 380, y);
      doc.text(new Date(reg.createdAt).toLocaleDateString(), 450, y);
      y += 25;
    });
    
    doc.end();
    
    return new Promise((resolve) => {
      stream.on('finish', () => resolve(filePath));
    });
  }

  async exportY2CMembersToPDF(members) {
    const tempDir = path.join(__dirname, '../../uploads/temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    const filePath = path.join(tempDir, `y2c_members_${Date.now()}.pdf`);
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(filePath);
    
    doc.pipe(stream);
    
    doc.fontSize(20)
      .text('Youth Computing - Membres Y2C', { align: 'center' })
      .moveDown();
    
    doc.fontSize(10)
      .text(`Date d'export: ${new Date().toLocaleDateString()}`, { align: 'center' })
      .moveDown(2);
    
    let y = doc.y;
    
    members.forEach((member, index) => {
      if (y > 700) {
        doc.addPage();
        y = 50;
      }
      
      doc.fontSize(12).font('Helvetica-Bold')
        .text(`Membre #${index + 1}`, 50, y);
      y += 20;
      
      doc.fontSize(10).font('Helvetica')
        .text(`Nom: ${member.name}`, 70, y)
        .text(`Email: ${member.email}`, 70, y + 15)
        .text(`Badge: ${member.badgeNumber || 'Non généré'}`, 70, y + 30)
        .text(`Statut: ${member.status}`, 70, y + 45)
        .text(`Adhésion payée: ${member.membershipFeePaid ? 'Oui' : 'Non'}`, 70, y + 60);
      
      y += 90;
    });
    
    doc.end();
    
    return new Promise((resolve) => {
      stream.on('finish', () => resolve(filePath));
    });
  }

  async exportStatsToExcel(stats) {
    const tempDir = path.join(__dirname, '../../uploads/temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    const workbook = new ExcelJS.Workbook();
    
    // Dashboard stats
    const dashboardSheet = workbook.addWorksheet('Dashboard');
    dashboardSheet.addRow(['Métrique', 'Valeur']);
    dashboardSheet.addRow(['Total Utilisateurs', stats.totalUsers]);
    dashboardSheet.addRow(['Total Formations', stats.totalFormations]);
    dashboardSheet.addRow(['Total Inscriptions', stats.totalRegistrations]);
    dashboardSheet.addRow(['Membres Y2C', stats.totalY2CMembers]);
    dashboardSheet.addRow(['Articles', stats.totalArticles]);
    dashboardSheet.addRow(['Projets', stats.totalProjects]);
    
    // Monthly stats
    const monthlySheet = workbook.addWorksheet('Mensuel');
    monthlySheet.addRow(['Mois', 'Inscriptions', 'Membres Y2C']);
    
    const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
    stats.monthlyStats.forEach((stat, index) => {
      monthlySheet.addRow([months[index], stat.registrations || 0, stat.y2cMembers || 0]);
    });
    
    const filePath = path.join(tempDir, `stats_${Date.now()}.xlsx`);
    await workbook.xlsx.writeFile(filePath);
    
    return filePath;
  }

  cleanupTempFile(filePath) {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
}

export default new ExportService();