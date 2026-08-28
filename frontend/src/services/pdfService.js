import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Professional PDF Service for HRMS
export const pdfService = {
  // Generate Payslip PDF
  generatePayslipPDF: (employeeData, payslipData) => {
    const doc = new jsPDF();
    
    // Company Header
    doc.setFillColor(66, 133, 244);
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('HRMS PAYSLIP', 105, 20, { align: 'center' });
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('Official Salary Statement', 105, 30, { align: 'center' });
    
    // Employee Information
    doc.setTextColor(44, 62, 80);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Employee Information', 20, 55);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Name: ${employeeData.name}`, 20, 65);
    doc.text(`Employee ID: ${employeeData.employeeId}`, 20, 72);
    doc.text(`Department: ${employeeData.department}`, 20, 79);
    doc.text(`Position: ${employeeData.position}`, 20, 86);
    
    // Payslip Period
    doc.text(`Pay Period: ${payslipData.period}`, 120, 65);
    doc.text(`Pay Date: ${payslipData.payDate}`, 120, 72);
    doc.text(`Currency: ${payslipData.currency}`, 120, 79);
    
    // Earnings Table
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Earnings', 20, 100);
    
    const earningsData = payslipData.earnings.map(item => [
      item.description,
      item.type,
      `${payslipData.currency} ${item.amount.toFixed(2)}`
    ]);
    
    autoTable(doc, {
      startY: 105,
      head: [['Description', 'Type', 'Amount']],
      body: earningsData,
      theme: 'grid',
      headStyles: {
        fillColor: [66, 133, 244],
        textColor: [255, 255, 255],
        fontStyle: 'bold'
      },
      columnStyles: {
        0: { cellWidth: 80 },
        1: { cellWidth: 50 },
        2: { cellWidth: 40, halign: 'right' }
      }
    });
    
    // Deductions Table
    const finalY = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Deductions', 20, finalY);
    
    const deductionsData = payslipData.deductions.map(item => [
      item.description,
      item.type,
      `${payslipData.currency} ${item.amount.toFixed(2)}`
    ]);
    
    autoTable(doc, {
      startY: finalY + 5,
      head: [['Description', 'Type', 'Amount']],
      body: deductionsData,
      theme: 'grid',
      headStyles: {
        fillColor: [231, 76, 60],
        textColor: [255, 255, 255],
        fontStyle: 'bold'
      },
      columnStyles: {
        0: { cellWidth: 80 },
        1: { cellWidth: 50 },
        2: { cellWidth: 40, halign: 'right' }
      }
    });
    
    // Summary
    const summaryY = doc.lastAutoTable.finalY + 15;
    doc.setFillColor(240, 240, 240);
    doc.rect(20, summaryY, 170, 40, 'F');
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Total Earnings:', 25, summaryY + 15);
    doc.text(`${payslipData.currency} ${payslipData.totalEarnings.toFixed(2)}`, 170, summaryY + 15, { align: 'right' });
    
    doc.text('Total Deductions:', 25, summaryY + 25);
    doc.text(`${payslipData.currency} ${payslipData.totalDeductions.toFixed(2)}`, 170, summaryY + 25, { align: 'right' });
    
    doc.setFontSize(14);
    doc.setTextColor(39, 174, 96);
    doc.text('NET PAY:', 25, summaryY + 35);
    doc.text(`${payslipData.currency} ${payslipData.netPay.toFixed(2)}`, 170, summaryY + 35, { align: 'right' });
    
    // Footer
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text('This is a computer-generated payslip. No signature required.', 105, 280, { align: 'center' });
    doc.text(`Generated on ${new Date().toLocaleDateString()}`, 105, 285, { align: 'center' });
    
    // Save PDF
    doc.save(`Payslip_${employeeData.employeeId}_${payslipData.period}.pdf`);
  },
  
  // Generate Attendance Report PDF
  generateAttendanceReportPDF: (reportData) => {
    const doc = new jsPDF();
    
    // Header
    doc.setFillColor(39, 174, 96);
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('ATTENDANCE REPORT', 105, 20, { align: 'center' });
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('Monthly Attendance Summary', 105, 30, { align: 'center' });
    
    // Report Info
    doc.setTextColor(44, 62, 80);
    doc.setFontSize(10);
    doc.text(`Department: ${reportData.department}`, 20, 50);
    doc.text(`Period: ${reportData.period}`, 20, 57);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 64);
    
    // Summary Statistics
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Summary Statistics', 20, 75);
    
    const statsData = [
      ['Total Employees', reportData.totalEmployees],
      ['Present Days', reportData.presentDays],
      ['Absent Days', reportData.absentDays],
      ['Late Arrivals', reportData.lateArrivals],
      ['Average Attendance', `${reportData.averageAttendance}%`]
    ];
    
    autoTable(doc, {
      startY: 80,
      head: [['Metric', 'Value']],
      body: statsData,
      theme: 'striped',
      headStyles: {
        fillColor: [39, 174, 96],
        textColor: [255, 255, 255],
        fontStyle: 'bold'
      }
    });
    
    // Employee Attendance Table
    const tableY = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Employee Attendance Details', 20, tableY);
    
    const attendanceData = reportData.employees.map(emp => [
      emp.name,
      emp.employeeId,
      `${emp.presentDays}/${reportData.totalWorkingDays}`,
      `${emp.attendanceRate}%`,
      emp.status
    ]);
    
    autoTable(doc, {
      startY: tableY + 5,
      head: [['Employee Name', 'Employee ID', 'Present/Total', 'Attendance %', 'Status']],
      body: attendanceData,
      theme: 'grid',
      headStyles: {
        fillColor: [66, 133, 244],
        textColor: [255, 255, 255],
        fontStyle: 'bold'
      },
      styles: {
        fontSize: 8
      }
    });
    
    // Footer
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text('HRMS Attendance Report', 105, 280, { align: 'center' });
    
    doc.save(`Attendance_Report_${reportData.period}.pdf`);
  },
  
  // Generate Payroll Report PDF
  generatePayrollReportPDF: (reportData) => {
    const doc = new jsPDF();
    
    // Header
    doc.setFillColor(241, 196, 15);
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('PAYROLL REPORT', 105, 20, { align: 'center' });
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('Monthly Payroll Summary', 105, 30, { align: 'center' });
    
    // Report Info
    doc.setTextColor(44, 62, 80);
    doc.setFontSize(10);
    doc.text(`Period: ${reportData.period}`, 20, 50);
    doc.text(`Total Employees: ${reportData.totalEmployees}`, 20, 57);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 64);
    
    // Summary
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Payroll Summary', 20, 75);
    
    const summaryData = [
      ['Total Payroll', `${reportData.currency} ${reportData.totalPayroll.toFixed(2)}`],
      ['Average Salary', `${reportData.currency} ${reportData.averageSalary.toFixed(2)}`],
      ['Total Overtime', `${reportData.currency} ${reportData.totalOvertime.toFixed(2)}`],
      ['Total Deductions', `${reportData.currency} ${reportData.totalDeductions.toFixed(2)}`],
      ['Net Payroll', `${reportData.currency} ${reportData.netPayroll.toFixed(2)}`]
    ];
    
    autoTable(doc, {
      startY: 80,
      head: [['Description', 'Amount']],
      body: summaryData,
      theme: 'striped',
      headStyles: {
        fillColor: [241, 196, 15],
        textColor: [255, 255, 255],
        fontStyle: 'bold'
      }
    });
    
    // Employee Payroll Table
    const tableY = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Employee Payroll Details', 20, tableY);
    
    const payrollData = reportData.employees.map(emp => [
      emp.name,
      emp.employeeId,
      emp.department,
      `${reportData.currency} ${emp.baseSalary.toFixed(2)}`,
      `${reportData.currency} ${emp.overtime.toFixed(2)}`,
      `${reportData.currency} ${emp.deductions.toFixed(2)}`,
      `${reportData.currency} ${emp.netPay.toFixed(2)}`
    ]);
    
    autoTable(doc, {
      startY: tableY + 5,
      head: [['Employee', 'ID', 'Department', 'Base Salary', 'Overtime', 'Deductions', 'Net Pay']],
      body: payrollData,
      theme: 'grid',
      headStyles: {
        fillColor: [241, 196, 15],
        textColor: [255, 255, 255],
        fontStyle: 'bold'
      },
      styles: {
        fontSize: 7
      }
    });
    
    // Footer
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text('HRMS Payroll Report', 105, 280, { align: 'center' });
    
    doc.save(`Payroll_Report_${reportData.period}.pdf`);
  },
  
  // Generate General Report PDF
  generateGeneralReportPDF: (reportData) => {
    const doc = new jsPDF();
    
    // Header
    doc.setFillColor(231, 76, 60);
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text(reportData.title || 'HRMS REPORT', 105, 20, { align: 'center' });
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(reportData.subtitle || 'Generated Report', 105, 30, { align: 'center' });
    
    // Report Info
    doc.setTextColor(44, 62, 80);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 50);
    doc.text(`By: ${reportData.generatedBy || 'HRMS System'}`, 20, 57);
    
    // Report Content
    if (reportData.summary) {
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('Summary', 20, 70);
      
      const summaryData = Object.entries(reportData.summary).map(([key, value]) => [
        key.charAt(0).toUpperCase() + key.slice(1),
        value
      ]);
      
      autoTable(doc, {
        startY: 75,
        head: [['Metric', 'Value']],
        body: summaryData,
        theme: 'striped',
        headStyles: {
          fillColor: [231, 76, 60],
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        }
      });
    }
    
    // Data Table
    if (reportData.data && reportData.data.length > 0) {
      const tableY = doc.lastAutoTable.finalY + 10;
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('Detailed Data', 20, tableY);
      
      const keys = Object.keys(reportData.data[0]);
      const tableData = reportData.data.map(row => keys.map(key => row[key]));
      
      autoTable(doc, {
        startY: tableY + 5,
        head: [keys.map(key => key.charAt(0).toUpperCase() + key.slice(1))],
        body: tableData,
        theme: 'grid',
        headStyles: {
          fillColor: [231, 76, 60],
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        },
        styles: {
          fontSize: 8
        }
      });
    }
    
    // Footer
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text('HRMS Report', 105, 280, { align: 'center' });
    
    const fileName = reportData.fileName || `HRMS_Report_${new Date().toLocaleDateString()}.pdf`;
    doc.save(fileName);
  }
};