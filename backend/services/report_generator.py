from typing import Dict, List
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
import io

def generate_pdf_report(case_info: Dict, suspicious_numbers: List[Dict], officer_list: List[Dict]) -> bytes:
    """Generates a PDF report for the case."""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter)
    styles = getSampleStyleSheet()
    elements = []

    # Title
    elements.append(Paragraph(f"Crime Intelligence Report: {case_info['name']}", styles['Title']))
    elements.append(Spacer(1, 12))

    # Case Details
    elements.append(Paragraph(f"Case ID: {case_info['case_id']}", styles['Normal']))
    elements.append(Paragraph(f"Description: {case_info['description']}", styles['Normal']))
    elements.append(Spacer(1, 12))

    # Officers
    elements.append(Paragraph("Assigned Officers:", styles['Heading2']))
    officer_data = [["Name", "ID", "Role"]]
    for off in officer_list:
        officer_data.append([off['name'], off['officer_id'], off['role']])
    
    t = Table(officer_data)
    t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, 0), colors.grey),
                           ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                           ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                           ('GRID', (0, 0), (-1, -1), 1, colors.black)]))
    elements.append(t)
    elements.append(Spacer(1, 12))

    # Suspicious Numbers
    elements.append(Paragraph("Suspicious Numbers Detected:", styles['Heading2']))
    suspicious_table = [["Phone Number", "Risk Score", "Reason"]]
    for num in suspicious_numbers[:10]: # Top 10
        suspicious_table.append([num['calling_number'], num['score'], "High frequency / Night activity"])
    
    t_susp = Table(suspicious_table)
    t_susp.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, 0), colors.darkred),
                                ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                                ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                                ('GRID', (0, 0), (-1, -1), 1, colors.black)]))
    elements.append(t_susp)
    
    doc.build(elements)
    buffer.seek(0)
    return buffer.getvalue()
