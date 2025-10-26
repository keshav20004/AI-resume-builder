import React, { useState, useRef } from 'react';
import { ResumeData, Template, ColorTheme } from '../types';
import { tailorResume, improveATS } from '../services/geminiService';
import { ModernTemplate, CreativeTemplate, ClassicTemplate, MinimalistTemplate, ExecutiveTemplate, TechnicalTemplate, AcademicTemplate } from './templates';
import { DownloadIcon, Wand2Icon, TargetIcon, BrainCircuitIcon, ChevronDownIcon, FileTextIcon, PaletteIcon, LayoutTemplateIcon, BotIcon, AlertCircleIcon } from './icons';

// --- COLOR THEMES ---
const themes: ColorTheme[] = [
    { name: 'Cyan', primary: 'text-cyan-700', secondary: 'bg-cyan-100', text: 'text-gray-800', background: 'bg-white', primaryPDF: [14, 116, 144], textPDF: [31, 41, 55], secondaryTextPDF: [100, 116, 139], backgroundPDF: [248, 250, 252] },
    { name: 'Indigo', primary: 'text-indigo-700', secondary: 'bg-indigo-100', text: 'text-gray-800', background: 'bg-white', primaryPDF: [67, 56, 202], textPDF: [31, 41, 55], secondaryTextPDF: [100, 116, 139], backgroundPDF: [248, 250, 252] },
    { name: 'Emerald', primary: 'text-emerald-700', secondary: 'bg-emerald-100', text: 'text-gray-800', background: 'bg-white', primaryPDF: [4, 120, 87], textPDF: [31, 41, 55], secondaryTextPDF: [100, 116, 139], backgroundPDF: [248, 250, 252] },
    { name: 'Slate', primary: 'text-slate-700', secondary: 'bg-slate-100', text: 'text-gray-800', background: 'bg-white', primaryPDF: [51, 65, 85], textPDF: [15, 23, 42], secondaryTextPDF: [71, 85, 105], backgroundPDF: [248, 250, 252] },
    { name: 'Amber', primary: 'text-amber-600', secondary: 'bg-amber-100', text: 'text-gray-800', background: 'bg-white', primaryPDF: [217, 119, 6], textPDF: [31, 41, 55], secondaryTextPDF: [100, 116, 139], backgroundPDF: [248, 250, 252] },
];

// --- PDF & TXT EXPORT ENGINE ---

const generatePdfFromData = async (data: ResumeData, template: Template, theme: ColorTheme) => {
    const jspdfModule = await import("https://aistudiocdn.com/jspdf@2.5.1/dist/jspdf.es.min.js");
    const { jsPDF } = jspdfModule;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
    
    // Call the template-specific PDF generation function
    switch(template) {
        case Template.Modern: generateModernPDF(doc, data, theme); break;
        case Template.Creative: generateCreativePDF(doc, data, theme); break;
        case Template.Classic: generateClassicPDF(doc, data, theme); break;
        case Template.Minimalist: generateMinimalistPDF(doc, data, theme); break;
        case Template.Executive: generateExecutivePDF(doc, data, theme); break;
        case Template.Technical: generateTechnicalPDF(doc, data, theme); break;
        case Template.Academic: generateAcademicPDF(doc, data, theme); break;
        default: generateModernPDF(doc, data, theme); // Fallback to modern
    }

    doc.save(`${template.toLowerCase()}_resume.pdf`);
};

const generateTxtFromData = (data: ResumeData, template: Template): string => {
    // Return template-specific TXT content
    switch(template) {
        case Template.Modern: return generateModernTxt(data);
        case Template.Creative: return generateCreativeTxt(data);
        case Template.Classic: return generateClassicTxt(data);
        case Template.Minimalist: return generateMinimalistTxt(data);
        case Template.Executive: return generateExecutiveTxt(data);
        case Template.Technical: return generateTechnicalTxt(data);
        case Template.Academic: return generateAcademicTxt(data);
        default: return generateModernTxt(data);
    }
}

// --- PDF HELPER FUNCTIONS ---
const LINE_PADDING = 4;
const ITEM_PADDING = 10;
const SECTION_PADDING = 15;

const addClickableLink = (doc: any, text: string, x: number, y: number, color: [number, number, number] = [66, 153, 225]) => {
    if (!text || text.trim() === '') return;
    const url = text.startsWith('http') ? text : `https://${text}`;
    doc.setTextColor(...color).textWithLink(text, x, y, { url });
};

const calculateWrappedTextHeight = (doc: any, text: string, maxWidth: number): number => {
    if (!text) return 0;
    const lines = doc.splitTextToSize(text, maxWidth);
    return (lines.length * doc.getLineHeight()) / doc.internal.scaleFactor;
};

const drawWrappedText = (doc: any, text: string, x: number, y: number, maxWidth: number, options?: any): number => {
    if (!text) return y;
    const lines = doc.splitTextToSize(text, maxWidth);
    doc.text(lines, x, y, options);
    return y + (lines.length * doc.getLineHeight()) / doc.internal.scaleFactor;
};

// --- UNIVERSAL PAGE BREAK HELPER ---
const createPageBreakChecker = (doc: any, margin: number) => {
    const pageHeight = doc.internal.pageSize.getHeight();
    let currentY = margin;
    
    return (neededHeight: number, yPosition: number): number => {
        if (yPosition + neededHeight > pageHeight - margin) {
            doc.addPage();
            // Re-apply background for new page if needed (e.g., Creative template)
            if (doc.getFillColor().r === 42 && doc.getFillColor().g === 50 && doc.getFillColor().b === 66) {
                doc.setFillColor(42, 50, 66).rect(0, 0, doc.internal.pageSize.getWidth(), pageHeight, 'F');
            }
            currentY = margin;
            return margin; // Return new y position
        }
        currentY = yPosition;
        return yPosition; // Return original y position
    };
};

// --- TEMPLATE-SPECIFIC PDF & TXT GENERATORS ---

// MODERN
const generateModernPDF = (doc: any, data: ResumeData, theme: ColorTheme) => {
    const margin = 40;
    const pageHeight = doc.internal.pageSize.getHeight();
    const pageWidth = doc.internal.pageSize.getWidth();
    const leftPanelWidth = pageWidth / 3;
    const rightPanelWidth = pageWidth - leftPanelWidth - margin * 2;
    let y = 0;
    const checkPageBreak = createPageBreakChecker(doc, margin);

    // Left Panel
    doc.setFillColor(241, 245, 249).rect(0, 0, leftPanelWidth, pageHeight, 'F');
    y = margin;
    doc.setFont('helvetica', 'bold').setFontSize(24).setTextColor(...theme.primaryPDF);
    y = drawWrappedText(doc, data.personalDetails.name, margin, y, leftPanelWidth - margin*1.5);
    
    y += 20;
    doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...theme.secondaryTextPDF);
    y = drawWrappedText(doc, data.personalDetails.email, margin, y, leftPanelWidth - margin*1.5) + LINE_PADDING;
    y = drawWrappedText(doc, data.personalDetails.phone, margin, y, leftPanelWidth - margin*1.5) + LINE_PADDING;
    y = drawWrappedText(doc, data.personalDetails.location, margin, y, leftPanelWidth - margin*1.5) + LINE_PADDING;
    
    doc.setFont('helvetica', 'normal').setFontSize(9);
    addClickableLink(doc, data.personalDetails.link, margin, y, theme.primaryPDF);
    y += doc.getFontSize(); // Manually advance Y for the link
    y += 30;

    const drawLeftSection = (title: string, content: () => void) => {
        y = checkPageBreak(40, y);
        doc.setFont('helvetica', 'bold').setFontSize(11).setTextColor(...theme.primaryPDF);
        doc.text(title.toUpperCase(), margin, y);
        y += 15;
        content();
        y += 20;
    };

    drawLeftSection('Skills', () => {
        doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...theme.textPDF);
        y = drawWrappedText(doc, data.skills.join(', '), margin, y, leftPanelWidth - margin*1.5);
    });

    drawLeftSection('Education', () => {
        data.educations.forEach(edu => {
            const blockHeight = calculateWrappedTextHeight(doc, edu.institution, leftPanelWidth - margin*1.5) +
                                calculateWrappedTextHeight(doc, edu.degree, leftPanelWidth - margin*1.5) +
                                calculateWrappedTextHeight(doc, edu.duration, leftPanelWidth - margin*1.5) + 10;
            y = checkPageBreak(blockHeight, y);
            doc.setFont('helvetica', 'bold').setFontSize(10).setTextColor(...theme.textPDF);
            y = drawWrappedText(doc, edu.institution, margin, y, leftPanelWidth - margin*1.5) + LINE_PADDING;
            doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...theme.secondaryTextPDF);
            y = drawWrappedText(doc, edu.degree, margin, y, leftPanelWidth - margin*1.5) + LINE_PADDING;
            y = drawWrappedText(doc, edu.duration, margin, y, leftPanelWidth - margin*1.5);
            y += ITEM_PADDING;
        });
    });

    // Right Panel
    let rightY = margin;
    const drawRightSection = (title: string, content: () => void) => {
        rightY = checkPageBreak(40, rightY);
        doc.setFont('helvetica', 'bold').setFontSize(14).setTextColor(...theme.primaryPDF);
        doc.text(title.toUpperCase(), leftPanelWidth + margin, rightY);
        doc.setDrawColor(...theme.primaryPDF).setLineWidth(1.5).line(leftPanelWidth + margin, rightY + 4, pageWidth - margin, rightY + 4);
        rightY += 25;
        content();
        rightY += SECTION_PADDING;
    };

    drawRightSection('Summary', () => {
        doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(...theme.textPDF);
        rightY = drawWrappedText(doc, data.summary, leftPanelWidth + margin, rightY, rightPanelWidth);
    });

    drawRightSection('Experience', () => {
        data.experiences.forEach(exp => {
            const blockHeight = exp.description.reduce((total, d) => total + calculateWrappedTextHeight(doc, `• ${d}`, rightPanelWidth - 10), 30);
            rightY = checkPageBreak(blockHeight, rightY);

            // CRITICAL FIX: To prevent text overlap, calculate available width for the left column.
            const rightText = exp.duration;
            doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(...theme.secondaryTextPDF);
            doc.text(rightText, pageWidth - margin, rightY, { align: 'right' });

            const rightTextWidth = doc.getStringUnitWidth(rightText) * 10 / doc.internal.scaleFactor;
            const maxLeftWidth = rightPanelWidth - rightTextWidth - 10; // 10pt padding

            doc.setFont('helvetica', 'bold').setFontSize(12).setTextColor(...theme.textPDF);
            const leftHeight = calculateWrappedTextHeight(doc, exp.role, maxLeftWidth);
            drawWrappedText(doc, exp.role, leftPanelWidth + margin, rightY, maxLeftWidth);
            rightY += leftHeight + 4;

            doc.setFont('helvetica', 'bold').setFontSize(10).setTextColor(...theme.primaryPDF);
            rightY = drawWrappedText(doc, exp.company, leftPanelWidth + margin, rightY, rightPanelWidth) + 10;
            
            doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...theme.textPDF);
            exp.description.forEach(d => {
                const descHeight = calculateWrappedTextHeight(doc, `• ${d}`, rightPanelWidth - 10);
                rightY = checkPageBreak(descHeight + LINE_PADDING, rightY);
                rightY = drawWrappedText(doc, `• ${d}`, leftPanelWidth + margin + 10, rightY, rightPanelWidth-10) + LINE_PADDING;
            });
            rightY += ITEM_PADDING;
        });
    });

    drawRightSection('Projects', () => {
        data.projects.forEach(proj => {
            const blockHeight = proj.description.reduce((total, d) => total + calculateWrappedTextHeight(doc, `• ${d}`, rightPanelWidth - 10), 40);
            rightY = checkPageBreak(blockHeight, rightY);

            const rightText = proj.duration;
            doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(...theme.secondaryTextPDF);
            doc.text(rightText, pageWidth - margin, rightY, { align: 'right' });
            
            const rightTextWidth = doc.getStringUnitWidth(rightText) * 10 / doc.internal.scaleFactor;
            const maxLeftWidth = rightPanelWidth - rightTextWidth - 10;
            
            doc.setFont('helvetica', 'bold').setFontSize(12).setTextColor(...theme.textPDF);
            const leftHeight = calculateWrappedTextHeight(doc, proj.name, maxLeftWidth);
            drawWrappedText(doc, proj.name, leftPanelWidth + margin, rightY, maxLeftWidth);
            rightY += leftHeight + 4;

            doc.setFont('helvetica', 'bold').setFontSize(10).setTextColor(...theme.primaryPDF);
            rightY = drawWrappedText(doc, proj.technologies.join(', '), leftPanelWidth + margin, rightY, rightPanelWidth) + LINE_PADDING;
            
            addClickableLink(doc, proj.link, leftPanelWidth + margin, rightY, theme.primaryPDF);
            rightY += doc.getFontSize() + 10;

            doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...theme.textPDF);
            proj.description.forEach(d => {
                const descHeight = calculateWrappedTextHeight(doc, `• ${d}`, rightPanelWidth - 10);
                rightY = checkPageBreak(descHeight + LINE_PADDING, rightY);
                rightY = drawWrappedText(doc, `• ${d}`, leftPanelWidth + margin + 10, rightY, rightPanelWidth-10) + LINE_PADDING;
            });
            rightY += ITEM_PADDING;
        });
    });
};
const generateModernTxt = (data: ResumeData) => {
    let content = `${data.personalDetails.name}\n\n`;
    content += `CONTACT\n${'-'.repeat(20)}\n`;
    content += `${data.personalDetails.email}\n${data.personalDetails.phone}\n${data.personalDetails.location}\n${data.personalDetails.link}\n\n`;
    content += `SKILLS\n${'-'.repeat(20)}\n${data.skills.join(', ')}\n\n`;
    content += `EDUCATION\n${'-'.repeat(20)}\n`;
    data.educations.forEach(edu => {
        content += `${edu.institution}\n${edu.degree}\n${edu.duration}\n\n`;
    });
    content += `SUMMARY\n${'-'.repeat(80)}\n${data.summary}\n\n`;
    content += `EXPERIENCE\n${'-'.repeat(80)}\n`;
    data.experiences.forEach(exp => {
        content += `${exp.role} | ${exp.company} | ${exp.duration}\n`;
        exp.description.forEach(d => content += `  - ${d}\n`);
        content += '\n';
    });
    content += `PROJECTS\n${'-'.repeat(80)}\n`;
    data.projects.forEach(proj => {
        content += `${proj.name} | ${proj.duration}\n`;
        content += `Technologies: ${proj.technologies.join(', ')}\n`;
        if (proj.link) content += `Link: ${proj.link}\n`;
        proj.description.forEach(d => content += `  - ${d}\n`);
        content += '\n';
    });
    return content;
};

// CREATIVE
const generateCreativePDF = (doc: any, data: ResumeData, theme: ColorTheme) => {
    const margin = 50;
    const pageHeight = doc.internal.pageSize.getHeight();
    const pageWidth = doc.internal.pageSize.getWidth();
    const contentWidth = pageWidth - margin * 2;
    
    // Hardcoded creative theme colors for PDF consistency
    const amberColor: [number, number, number] = [251, 191, 36]; // Amber-400
    const lightTextColor: [number, number, number] = [226, 232, 240]; // Slate-200
    const mutedTextColor: [number, number, number] = [148, 163, 184]; // Slate-400
    const bgColor: [number, number, number] = [42, 50, 66]; // Custom dark bg

    doc.setFillColor(...bgColor);
    const checkPageBreak = createPageBreakChecker(doc, margin);
    let y = margin;
    
    doc.rect(0, 0, pageWidth, pageHeight, 'F');

    // Header
    doc.setFont('helvetica', 'bold').setFontSize(36).setTextColor(...amberColor);
    y = drawWrappedText(doc, data.personalDetails.name, pageWidth / 2, y, contentWidth, { align: 'center' });
    y += 10;

    doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...lightTextColor);
    const contactInfo = [data.personalDetails.email, data.personalDetails.phone, data.personalDetails.location].filter(Boolean).join('  •  ');
    doc.text(contactInfo, pageWidth / 2, y, { align: 'center' });
    y += 12;

    const linkText = data.personalDetails.link || '';
    if (linkText) {
        const linkWidth = doc.getStringUnitWidth(linkText) * 9 / doc.internal.scaleFactor;
        addClickableLink(doc, linkText, (pageWidth / 2) - (linkWidth / 2), y, amberColor);
        y += doc.getFontSize();
    }
    y += 15;

    doc.setDrawColor(...amberColor).setLineWidth(1.5).line(margin, y, pageWidth - margin, y);
    y += 30;

    const drawSection = (title: string, content: () => void) => {
        const titleHeight = 40;
        y = checkPageBreak(titleHeight, y);
        doc.setFont('helvetica', 'bold').setFontSize(14).setTextColor(...amberColor);
        doc.text(title.toUpperCase(), margin, y);
        y += 20;
        content();
        y += SECTION_PADDING; // Spacing after section
    };
    
    drawSection('Professional Summary', () => {
        doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(...lightTextColor);
        const summaryHeight = calculateWrappedTextHeight(doc, data.summary, contentWidth);
        y = checkPageBreak(summaryHeight, y);
        y = drawWrappedText(doc, data.summary, margin, y, contentWidth);
    });

    drawSection('Work Experience', () => {
        data.experiences.forEach(exp => {
            const blockHeight = exp.description.reduce((total, d) => total + calculateWrappedTextHeight(doc, `• ${d}`, contentWidth - 10), 45);
            y = checkPageBreak(blockHeight, y);

            const rightText = exp.duration;
            doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(...mutedTextColor);
            doc.text(rightText, pageWidth - margin, y, { align: 'right' });
            
            const rightTextWidth = doc.getStringUnitWidth(rightText) * 10 / doc.internal.scaleFactor;
            const maxLeftWidth = contentWidth - rightTextWidth - 10;
            
            doc.setFont('helvetica', 'bold').setFontSize(11).setTextColor(...lightTextColor);
            const leftHeight = calculateWrappedTextHeight(doc, exp.role, maxLeftWidth);
            drawWrappedText(doc, exp.role, margin, y, maxLeftWidth);
            y += leftHeight + 4;

            doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(...lightTextColor);
            y = drawWrappedText(doc, exp.company, margin, y, contentWidth) + 10;

            doc.setFont('helvetica', 'normal').setFontSize(9);
            exp.description.forEach(d => {
                const descHeight = calculateWrappedTextHeight(doc, `• ${d}`, contentWidth - 10);
                y = checkPageBreak(descHeight + LINE_PADDING, y);
                y = drawWrappedText(doc, `• ${d}`, margin + 10, y, contentWidth - 10) + LINE_PADDING;
            });
            y += ITEM_PADDING;
        });
    });

    drawSection('Projects', () => {
        data.projects.forEach(proj => {
            const blockHeight = proj.description.reduce((total, d) => total + calculateWrappedTextHeight(doc, `• ${d}`, contentWidth - 10), 55);
            y = checkPageBreak(blockHeight, y);

            const rightText = proj.duration;
            doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(...mutedTextColor);
            doc.text(rightText, pageWidth - margin, y, { align: 'right' });

            const rightTextWidth = doc.getStringUnitWidth(rightText) * 10 / doc.internal.scaleFactor;
            const maxLeftWidth = contentWidth - rightTextWidth - 10;

            doc.setFont('helvetica', 'bold').setFontSize(11).setTextColor(...lightTextColor);
            const leftHeight = calculateWrappedTextHeight(doc, proj.name, maxLeftWidth);
            drawWrappedText(doc, proj.name, margin, y, maxLeftWidth);
            y += leftHeight + 4;
            
            doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...amberColor);
            y = drawWrappedText(doc, proj.technologies.join(', '), margin, y, contentWidth) + LINE_PADDING;
            
            const projectLink = proj.link || '';
            if(projectLink) {
                 addClickableLink(doc, projectLink, margin, y, mutedTextColor);
                 y += doc.getFontSize() + 8;
            }

            doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...lightTextColor);
            proj.description.forEach(d => {
                const descHeight = calculateWrappedTextHeight(doc, `• ${d}`, contentWidth - 10);
                y = checkPageBreak(descHeight + LINE_PADDING, y);
                y = drawWrappedText(doc, `• ${d}`, margin + 10, y, contentWidth - 10) + LINE_PADDING;
            });
            y += ITEM_PADDING;
        });
    });
    
    drawSection('Skills', () => {
        doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(...lightTextColor);
        const skillsHeight = calculateWrappedTextHeight(doc, data.skills.join(', '), contentWidth);
        y = checkPageBreak(skillsHeight, y);
        y = drawWrappedText(doc, data.skills.join(', '), margin, y, contentWidth);
    });

    drawSection('Education', () => {
        data.educations.forEach(edu => {
            const blockHeight = 40;
            y = checkPageBreak(blockHeight, y);
            
            const rightText = edu.duration;
            doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...mutedTextColor);
            doc.text(rightText, pageWidth - margin, y, { align: 'right' });
            
            const rightTextWidth = doc.getStringUnitWidth(rightText) * 9 / doc.internal.scaleFactor;
            const maxLeftWidth = contentWidth - rightTextWidth - 10;

            doc.setFont('helvetica', 'bold').setFontSize(10).setTextColor(...lightTextColor);
            const leftHeight = calculateWrappedTextHeight(doc, edu.institution, maxLeftWidth);
            drawWrappedText(doc, edu.institution, margin, y, maxLeftWidth);
            y += leftHeight + 2;

            doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...lightTextColor);
            y = drawWrappedText(doc, edu.degree, margin, y, contentWidth) + ITEM_PADDING;
        });
    });
};
const generateCreativeTxt = (data: ResumeData) => {
    let content = `*** ${data.personalDetails.name.toUpperCase()} ***\n`;
    content += `${[data.personalDetails.email, data.personalDetails.phone, data.personalDetails.location, data.personalDetails.link].filter(Boolean).join(' | ')}\n\n`;
    content += `[ PROFESSIONAL SUMMARY ]\n${data.summary}\n\n`;
    content += `[ SKILLS ]\n${data.skills.join(', ')}\n\n`;
    content += `[ WORK EXPERIENCE ]\n`;
    data.experiences.forEach(exp => {
        content += `> ${exp.role} at ${exp.company} (${exp.duration})\n`;
        exp.description.forEach(d => content += `  - ${d}\n`);
        content += '\n';
    });
    content += `[ PROJECTS ]\n`;
    data.projects.forEach(proj => {
        content += `> ${proj.name} (${proj.duration})\n`;
        content += `  Technologies: ${proj.technologies.join(', ')}\n`;
        if (proj.link) content += `  Link: ${proj.link}\n`;
        proj.description.forEach(d => content += `  - ${d}\n`);
        content += '\n';
    });
    content += `[ EDUCATION ]\n`;
    data.educations.forEach(edu => {
        content += `> ${edu.institution} - ${edu.degree} (${edu.duration})\n`;
    });
    return content;
};

// CLASSIC
const generateClassicPDF = (doc: any, data: ResumeData, theme: ColorTheme) => {
    const pageHeight = doc.internal.pageSize.getHeight();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 50;
    const contentWidth = pageWidth - margin * 2;
    let y = 60;
    const checkPageBreak = createPageBreakChecker(doc, margin);
    
    // Header
    doc.setFont('times', 'bold').setFontSize(28).setTextColor(0,0,0);
    y = drawWrappedText(doc, data.personalDetails.name, pageWidth / 2, y, contentWidth, { align: 'center' });
    y += 5;
    doc.setFont('times', 'normal').setFontSize(10);
    const contactInfo = [data.personalDetails.location, data.personalDetails.phone, data.personalDetails.email, data.personalDetails.link].filter(Boolean).join(' | ');
    y = drawWrappedText(doc, contactInfo, pageWidth / 2, y, contentWidth, { align: 'center' });
    y += 20;

    // Sections
    const drawSection = (title: string, content: () => void) => {
        y = checkPageBreak(40, y);
        doc.setFont('times', 'bold').setFontSize(12).setTextColor(0,0,0);
        doc.text(title, margin, y);
        doc.setDrawColor(0,0,0).line(margin, y + 2, pageWidth - margin, y + 2);
        y += 20;
        content();
        y += SECTION_PADDING;
    };

    drawSection('SUMMARY', () => {
        doc.setFont('times', 'normal').setFontSize(10);
        y = checkPageBreak(calculateWrappedTextHeight(doc, data.summary, contentWidth), y);
        y = drawWrappedText(doc, data.summary, margin, y, contentWidth);
    });

    drawSection('EXPERIENCE', () => {
        data.experiences.forEach(exp => {
            const blockHeight = exp.description.reduce((total, d) => total + calculateWrappedTextHeight(doc, `- ${d}`, contentWidth - 10), 30);
            y = checkPageBreak(blockHeight, y);

            const rightText = exp.duration;
            const leftText = `${exp.role}, ${exp.company}`;
            
            doc.setFont('times', 'normal').setFontSize(10);
            doc.text(rightText, pageWidth - margin, y, { align: 'right' });
            
            const rightTextWidth = doc.getStringUnitWidth(rightText) * 10 / doc.internal.scaleFactor;
            const maxLeftWidth = contentWidth - rightTextWidth - 10;
            
            doc.setFont('times', 'bold').setFontSize(11);
            const leftHeight = calculateWrappedTextHeight(doc, leftText, maxLeftWidth);
            drawWrappedText(doc, leftText, margin, y, maxLeftWidth);
            y += leftHeight + 5;
            
            doc.setFont('times', 'normal').setFontSize(10);
            exp.description.forEach(d => {
                const height = calculateWrappedTextHeight(doc, `- ${d}`, contentWidth - 10);
                y = checkPageBreak(height + LINE_PADDING, y);
                y = drawWrappedText(doc, `- ${d}`, margin + 10, y, contentWidth - 10) + LINE_PADDING;
            });
            y += ITEM_PADDING;
        });
    });

    drawSection('PROJECTS', () => {
        data.projects.forEach(proj => {
            const blockHeight = proj.description.reduce((total, d) => total + calculateWrappedTextHeight(doc, `- ${d}`, contentWidth - 10), 40);
            y = checkPageBreak(blockHeight, y);

            const rightText = proj.duration;
            const leftText = proj.name;

            doc.setFont('times', 'normal').setFontSize(10);
            doc.text(rightText, pageWidth - margin, y, { align: 'right' });

            const rightTextWidth = doc.getStringUnitWidth(rightText) * 10 / doc.internal.scaleFactor;
            const maxLeftWidth = contentWidth - rightTextWidth - 10;

            doc.setFont('times', 'bold').setFontSize(11);
            const leftHeight = calculateWrappedTextHeight(doc, leftText, maxLeftWidth);
            drawWrappedText(doc, leftText, margin, y, maxLeftWidth);
            y += leftHeight + 5;
            
            doc.setFont('times', 'italic').setFontSize(10);
            y = drawWrappedText(doc, proj.technologies.join(', '), margin, y, contentWidth) + LINE_PADDING;
            
            addClickableLink(doc, proj.link, margin, y);
            y += doc.getFontSize() + 10;

            doc.setFont('times', 'normal').setFontSize(10);
             proj.description.forEach(d => {
                const height = calculateWrappedTextHeight(doc, `- ${d}`, contentWidth - 10);
                y = checkPageBreak(height + LINE_PADDING, y);
                y = drawWrappedText(doc, `- ${d}`, margin + 10, y, contentWidth - 10) + LINE_PADDING;
            });
            y += ITEM_PADDING;
        });
    });

    drawSection('EDUCATION', () => {
        data.educations.forEach(edu => {
            const leftText = `${edu.institution}, ${edu.degree}`;
            const rightText = edu.duration;
            const blockHeight = calculateWrappedTextHeight(doc, leftText, contentWidth * 0.7);
            y = checkPageBreak(blockHeight + ITEM_PADDING, y);

            doc.setFont('times', 'normal').setFontSize(10);
            doc.text(rightText, pageWidth - margin, y, { align: 'right' });
            
            const rightTextWidth = doc.getStringUnitWidth(rightText) * 10 / doc.internal.scaleFactor;
            const maxLeftWidth = contentWidth - rightTextWidth - 10;

            // Using combined text for robustness against overlap.
            doc.setFont('times', 'bold').setFontSize(11);
            const height = calculateWrappedTextHeight(doc, leftText, maxLeftWidth);
            drawWrappedText(doc, leftText, margin, y, maxLeftWidth);
            y += height + ITEM_PADDING;
        });
    });

    drawSection('SKILLS', () => {
        doc.setFont('times', 'normal').setFontSize(10);
        y = checkPageBreak(calculateWrappedTextHeight(doc, data.skills.join(', '), contentWidth), y);
        y = drawWrappedText(doc, data.skills.join(', '), margin, y, contentWidth);
    });
};
const generateClassicTxt = (data: ResumeData) => {
    let content = `${data.personalDetails.name.toUpperCase()}\n`;
    content += `${[data.personalDetails.location, data.personalDetails.phone, data.personalDetails.email, data.personalDetails.link].filter(Boolean).join(' | ')}\n\n`;
    
    content += `SUMMARY\n${'-'.repeat(80)}\n${data.summary}\n\n`;
    
    content += `EXPERIENCE\n${'-'.repeat(80)}\n`;
    data.experiences.forEach(exp => {
        content += `${exp.role}, ${exp.company}\t\t${exp.duration}\n`;
        exp.description.forEach(d => content += `  - ${d}\n`);
        content += '\n';
    });

    content += `PROJECTS\n${'-'.repeat(80)}\n`;
    data.projects.forEach(proj => {
        content += `${proj.name}\t\t${proj.duration}\n`;
        content += `Technologies: ${proj.technologies.join(', ')}\n`;
        if (proj.link) content += `Link: ${proj.link}\n`;
        proj.description.forEach(d => content += `  - ${d}\n`);
        content += '\n';
    });
    
    content += `EDUCATION\n${'-'.repeat(80)}\n`;
    data.educations.forEach(edu => {
        content += `${edu.institution}, ${edu.degree}\t\t${edu.duration}\n`;
    });
    content += '\n';
    
    content += `SKILLS\n${'-'.repeat(80)}\n${data.skills.join(', ')}\n`;
    return content;
};

// MINIMALIST
const generateMinimalistPDF = (doc: any, data: ResumeData, theme: ColorTheme) => {
    const margin = 60;
    const pageHeight = doc.internal.pageSize.getHeight();
    const pageWidth = doc.internal.pageSize.getWidth();
    const leftColWidth = (pageWidth - margin*2) / 3;
    const rightColWidth = (pageWidth - margin*2) * (2/3) - 20;
    const rightColX = margin + leftColWidth + 20;
    let y = margin;
    const checkPageBreak = createPageBreakChecker(doc, margin);

    doc.setFont('helvetica', 'bold').setFontSize(24).setTextColor(...theme.textPDF);
    y = drawWrappedText(doc, data.personalDetails.name, margin, y, pageWidth-margin*2);
    y += 10;
    doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...theme.primaryPDF);
    const contactInfo = [data.personalDetails.email, data.personalDetails.phone, data.personalDetails.location, data.personalDetails.link].filter(Boolean).join('  •  ');
    y = drawWrappedText(doc, contactInfo, margin, y, pageWidth-margin*2);
    y += 25;

    doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(...theme.textPDF);
    y = drawWrappedText(doc, data.summary, margin, y, pageWidth-margin*2);
    y += 25;

    let leftY = y;
    let rightY = y;

    const drawHeader = (text: string, yPos: number, xPos: number) => {
        doc.setFont('helvetica', 'bold').setFontSize(10).setTextColor(...theme.textPDF);
        doc.text(text.toUpperCase(), xPos, yPos);
        return yPos + 18;
    };

    // Left Column
    leftY = drawHeader('Skills', leftY, margin);
    doc.setFont('helvetica', 'normal').setFontSize(9);
    leftY = drawWrappedText(doc, data.skills.join(', '), margin, leftY, leftColWidth);
    leftY += 20;

    leftY = drawHeader('Education', leftY, margin);
    data.educations.forEach(edu => {
        doc.setFont('helvetica', 'bold').setFontSize(10);
        leftY = drawWrappedText(doc, edu.institution, margin, leftY, leftColWidth) + LINE_PADDING;
        doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...theme.secondaryTextPDF);
        leftY = drawWrappedText(doc, edu.degree, margin, leftY, leftColWidth) + LINE_PADDING;
        leftY = drawWrappedText(doc, edu.duration, margin, leftY, leftColWidth);
        leftY += ITEM_PADDING;
    });

    // Right Column
    rightY = drawHeader('Experience', rightY, rightColX);
    data.experiences.forEach(exp => {
        const rightText = exp.duration;
        doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...theme.secondaryTextPDF);
        doc.text(rightText, pageWidth - margin, rightY, { align: 'right' });

        const rightTextWidth = doc.getStringUnitWidth(rightText) * 9 / doc.internal.scaleFactor;
        const maxLeftWidth = rightColWidth - rightTextWidth - 10;

        doc.setFont('helvetica', 'bold').setFontSize(11).setTextColor(...theme.textPDF);
        const leftHeight = calculateWrappedTextHeight(doc, exp.role, maxLeftWidth);
        drawWrappedText(doc, exp.role, rightColX, rightY, maxLeftWidth);
        rightY += leftHeight + 3;
        
        doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(...theme.primaryPDF);
        rightY = drawWrappedText(doc, exp.company, rightColX, rightY, rightColWidth) + 10;
        
        doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...theme.textPDF);
        exp.description.forEach(d => {
            rightY = drawWrappedText(doc, `• ${d}`, rightColX + 10, rightY, rightColWidth-10) + LINE_PADDING;
        });
        rightY += ITEM_PADDING;
    });

    rightY = drawHeader('Projects', rightY, rightColX);
    data.projects.forEach(proj => {
        const rightText = proj.duration;
        doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...theme.secondaryTextPDF);
        doc.text(rightText, pageWidth - margin, rightY, { align: 'right' });

        const rightTextWidth = doc.getStringUnitWidth(rightText) * 9 / doc.internal.scaleFactor;
        const maxLeftWidth = rightColWidth - rightTextWidth - 10;

        doc.setFont('helvetica', 'bold').setFontSize(11).setTextColor(...theme.textPDF);
        const leftHeight = calculateWrappedTextHeight(doc, proj.name, maxLeftWidth);
        drawWrappedText(doc, proj.name, rightColX, rightY, maxLeftWidth);
        rightY += leftHeight + 3;

        doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(...theme.primaryPDF);
        rightY = drawWrappedText(doc, proj.technologies.join(', '), rightColX, rightY, rightColWidth) + LINE_PADDING;

        addClickableLink(doc, proj.link, rightColX, rightY, theme.primaryPDF);
        rightY += doc.getFontSize() + 10;

        doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...theme.textPDF);
        proj.description.forEach(d => {
            rightY = drawWrappedText(doc, `• ${d}`, rightColX + 10, rightY, rightColWidth-10) + LINE_PADDING;
        });
        rightY += ITEM_PADDING;
    });
};
const generateMinimalistTxt = (data: ResumeData) => {
    let content = `${data.personalDetails.name}\n`;
    content += `${[data.personalDetails.email, data.personalDetails.phone, data.personalDetails.location, data.personalDetails.link].filter(Boolean).join(' | ')}\n\n`;
    content += `${data.summary}\n\n`;
    content += `SKILLS\n${data.skills.join(', ')}\n\n`;
    content += `EDUCATION\n`;
    data.educations.forEach(edu => {
        content += `${edu.institution} - ${edu.degree} (${edu.duration})\n`;
    });
    content += `\nEXPERIENCE\n`;
    data.experiences.forEach(exp => {
        content += `${exp.role} at ${exp.company} (${exp.duration})\n`;
        exp.description.forEach(d => content += `  - ${d}\n`);
        content += '\n';
    });
    content += `PROJECTS\n`;
    data.projects.forEach(proj => {
        content += `${proj.name} (${proj.duration})\n`;
        content += `  Tech: ${proj.technologies.join(', ')}\n`;
        if (proj.link) content += `  Link: ${proj.link}\n`;
        proj.description.forEach(d => content += `  - ${d}\n`);
        content += '\n';
    });
    return content;
};

// EXECUTIVE
const generateExecutivePDF = (doc: any, data: ResumeData, theme: ColorTheme) => {
    const margin = 50;
    const pageHeight = doc.internal.pageSize.getHeight();
    const pageWidth = doc.internal.pageSize.getWidth();
    const contentWidth = pageWidth - margin * 2;
    let y = margin;
    const checkPageBreak = createPageBreakChecker(doc, margin);

    // Header
    doc.setFont('times', 'bold').setFontSize(32).setTextColor(...theme.textPDF);
    doc.text(data.personalDetails.name, margin, y);
    y += 20;
    doc.setDrawColor(...theme.primaryPDF).setLineWidth(3).line(margin, y, pageWidth - margin, y);
    y += 15;
    doc.setFont('times', 'normal').setFontSize(9);
    const contactInfo = [data.personalDetails.location, data.personalDetails.phone, data.personalDetails.email, data.personalDetails.link].filter(Boolean).join('   |   ');
    doc.text(contactInfo, margin, y);
    y += 30;

    const drawSection = (title: string, content: () => void) => {
        y = checkPageBreak(40, y);
        doc.setFont('times', 'bold').setFontSize(11).setTextColor(...theme.textPDF);
        doc.text(title.toUpperCase(), margin, y);
        y += 15;
        content();
        y += SECTION_PADDING;
    };

    drawSection('Professional Summary', () => {
        doc.setFont('times', 'normal').setFontSize(10);
        y = drawWrappedText(doc, data.summary, margin, y, contentWidth);
    });

    drawSection('Core Competencies', () => {
        doc.setFont('times', 'normal').setFontSize(10);
        y = drawWrappedText(doc, data.skills.join('  •  '), margin, y, contentWidth);
    });

    drawSection('Professional Experience', () => {
        data.experiences.forEach(exp => {
            y = checkPageBreak(60, y);
            const rightText = exp.duration;
            const leftText = exp.role;
            
            doc.setFont('times', 'normal').setFontSize(10);
            doc.text(rightText, pageWidth - margin, y, { align: 'right' });
            
            const rightTextWidth = doc.getStringUnitWidth(rightText) * 10 / doc.internal.scaleFactor;
            const maxLeftWidth = contentWidth - rightTextWidth - 10;
            
            doc.setFont('times', 'bold').setFontSize(12);
            const leftHeight = calculateWrappedTextHeight(doc, leftText, maxLeftWidth);
            drawWrappedText(doc, leftText, margin, y, maxLeftWidth);
            y += leftHeight + 4;
            
            doc.setFont('times', 'bold').setFontSize(10);
            y = drawWrappedText(doc, exp.company, margin, y, contentWidth) + 10;
            
            doc.setFont('times', 'normal').setFontSize(10);
            exp.description.forEach(d => {
                const descHeight = calculateWrappedTextHeight(doc, `• ${d}`, contentWidth-10);
                y = checkPageBreak(descHeight + LINE_PADDING, y);
                y = drawWrappedText(doc, `• ${d}`, margin + 10, y, contentWidth-10) + LINE_PADDING;
            });
            y += ITEM_PADDING;
        });
    });

    drawSection('Projects', () => {
        data.projects.forEach(proj => {
            y = checkPageBreak(60, y);
            const rightText = proj.duration;
            const leftText = proj.name;

            doc.setFont('times', 'normal').setFontSize(10);
            doc.text(rightText, pageWidth - margin, y, { align: 'right' });

            const rightTextWidth = doc.getStringUnitWidth(rightText) * 10 / doc.internal.scaleFactor;
            const maxLeftWidth = contentWidth - rightTextWidth - 10;

            doc.setFont('times', 'bold').setFontSize(12);
            const leftHeight = calculateWrappedTextHeight(doc, leftText, maxLeftWidth);
            drawWrappedText(doc, leftText, margin, y, maxLeftWidth);
            y += leftHeight + 4;
            
            doc.setFont('times', 'bold').setFontSize(10);
            y = drawWrappedText(doc, proj.technologies.join(', '), margin, y, contentWidth) + LINE_PADDING;
            
            addClickableLink(doc, proj.link, margin, y, theme.primaryPDF);
            y += doc.getFontSize() + 10;
            
            doc.setFont('times', 'normal').setFontSize(10);
            proj.description.forEach(d => {
                const descHeight = calculateWrappedTextHeight(doc, `• ${d}`, contentWidth-10);
                y = checkPageBreak(descHeight + LINE_PADDING, y);
                y = drawWrappedText(doc, `• ${d}`, margin + 10, y, contentWidth-10) + LINE_PADDING;
            });
            y += ITEM_PADDING;
        });
    });

    drawSection('Education', () => {
        data.educations.forEach(edu => {
            const leftText = `${edu.institution}, ${edu.degree}`;
            const rightText = edu.duration;
            y = checkPageBreak(calculateWrappedTextHeight(doc, leftText, contentWidth - 60) + ITEM_PADDING, y);
            
            doc.setFont('times', 'normal').setFontSize(10);
            doc.text(rightText, pageWidth - margin, y, { align: 'right' });

            const rightTextWidth = doc.getStringUnitWidth(rightText) * 10 / doc.internal.scaleFactor;
            const maxLeftWidth = contentWidth - rightTextWidth - 10;

            doc.setFont('times', 'bold').setFontSize(10);
            const leftHeight = calculateWrappedTextHeight(doc, leftText, maxLeftWidth);
            drawWrappedText(doc, leftText, margin, y, maxLeftWidth);
            y += leftHeight + ITEM_PADDING;
        });
    });
};
const generateExecutiveTxt = (data: ResumeData) => {
    let content = `${data.personalDetails.name}\n${'='.repeat(80)}\n`;
    content += `${[data.personalDetails.location, data.personalDetails.phone, data.personalDetails.email, data.personalDetails.link].filter(Boolean).join(' | ')}\n\n`;
    content += `PROFESSIONAL SUMMARY\n${'-'.repeat(25)}\n${data.summary}\n\n`;
    content += `CORE COMPETENCIES\n${'-'.repeat(25)}\n${data.skills.join(' • ')}\n\n`;
    content += `PROFESSIONAL EXPERIENCE\n${'-'.repeat(25)}\n`;
    data.experiences.forEach(exp => {
        content += `${exp.role.toUpperCase()} | ${exp.company} | ${exp.duration}\n`;
        exp.description.forEach(d => content += `  - ${d}\n`);
        content += '\n';
    });
    content += `PROJECTS\n${'-'.repeat(25)}\n`;
    data.projects.forEach(proj => {
        content += `${proj.name.toUpperCase()} | ${proj.duration}\n`;
        content += `  Technologies: ${proj.technologies.join(', ')}\n`;
        if (proj.link) content += `  Link: ${proj.link}\n`;
        proj.description.forEach(d => content += `  - ${d}\n`);
        content += '\n';
    });
    content += `EDUCATION\n${'-'.repeat(25)}\n`;
    data.educations.forEach(edu => {
        content += `${edu.institution}, ${edu.degree} | ${edu.duration}\n`;
    });
    return content;
};

// TECHNICAL
const generateTechnicalPDF = (doc: any, data: ResumeData, theme: ColorTheme) => {
    const margin = 40;
    const pageWidth = doc.internal.pageSize.getWidth();
    const contentWidth = pageWidth - margin * 2;
    let y = margin;
    const checkPageBreak = createPageBreakChecker(doc, margin);

    // Header
    doc.setFont('helvetica', 'bold').setFontSize(24).setTextColor(...theme.textPDF);
    doc.text(data.personalDetails.name, margin, y);
    doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...theme.secondaryTextPDF);
    const contactInfo = `${data.personalDetails.location} | ${data.personalDetails.email} | ${data.personalDetails.phone} | ${data.personalDetails.link}`;
    y = drawWrappedText(doc, contactInfo, margin, y + 15, contentWidth);
    y += 20;

    const drawSection = (title: string, content: () => void) => {
        y = checkPageBreak(40, y);
        doc.setFont('helvetica', 'bold').setFontSize(10).setTextColor(...theme.primaryPDF);
        doc.text(title.toUpperCase(), margin, y);
        doc.setDrawColor(...theme.primaryPDF).setLineWidth(0.5).line(margin, y + 2, pageWidth - margin, y + 2);
        y += 20;
        content();
        y += SECTION_PADDING;
    };
    
    drawSection('Summary', () => {
        doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(...theme.textPDF);
        y = drawWrappedText(doc, data.summary, margin, y, contentWidth);
    });

    drawSection('Skills', () => {
        doc.setFont('courier', 'normal').setFontSize(9).setTextColor(...theme.textPDF);
        y = drawWrappedText(doc, data.skills.join(', '), margin, y, contentWidth);
    });

    const drawGridSection = (title: string, items: any[], renderItem: (item: any, yPos: number) => number) => {
        y = checkPageBreak(40, y);
        doc.setFont('helvetica', 'bold').setFontSize(10).setTextColor(...theme.primaryPDF);
        doc.text(title.toUpperCase(), margin, y);
        doc.setDrawColor(...theme.primaryPDF).setLineWidth(0.5).line(margin, y + 2, pageWidth - margin, y + 2);
        y += 20;
        items.forEach(item => {
            y = renderItem(item, y);
            y += ITEM_PADDING + 5; // Increased padding for safety
        });
        y += 5;
    };
    
    const col1Width = contentWidth * 0.25;
    const col2X = margin + col1Width + 10;
    const col2Width = contentWidth * 0.75 - 10;

    drawGridSection('Experience', data.experiences, (exp, currentY) => {
        const blockHeight = exp.description.reduce((total, d) => total + calculateWrappedTextHeight(doc, `• ${d}`, col2Width - 10), 30);
        let yPos = checkPageBreak(blockHeight, currentY);
        
        doc.setFont('helvetica', 'bold').setFontSize(10).setTextColor(...theme.textPDF);
        let leftY = drawWrappedText(doc, exp.company, margin, yPos, col1Width) + LINE_PADDING;
        doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...theme.secondaryTextPDF);
        leftY = drawWrappedText(doc, exp.duration, margin, leftY, col1Width);

        let rightY = yPos;
        doc.setFont('helvetica', 'bold').setFontSize(11).setTextColor(...theme.textPDF);
        rightY = drawWrappedText(doc, exp.role, col2X, rightY, col2Width) + LINE_PADDING;
        doc.setFont('helvetica', 'normal').setFontSize(9);
        exp.description.forEach(d => {
            rightY = drawWrappedText(doc, `• ${d}`, col2X + 10, rightY, col2Width - 10) + LINE_PADDING;
        });

        return Math.max(leftY, rightY);
    });

    drawGridSection('Projects', data.projects, (proj, currentY) => {
        const blockHeight = proj.description.reduce((total, d) => total + calculateWrappedTextHeight(doc, `• ${d}`, col2Width - 10), 40);
        let yPos = checkPageBreak(blockHeight, currentY);

        let leftY = yPos;
        doc.setFont('helvetica', 'bold').setFontSize(10).setTextColor(...theme.textPDF);
        leftY = drawWrappedText(doc, proj.name, margin, leftY, col1Width) + LINE_PADDING;
        doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...theme.secondaryTextPDF);
        leftY = drawWrappedText(doc, proj.duration, margin, leftY, col1Width);
        
        let rightY = yPos;
        doc.setFont('helvetica', 'bold').setFontSize(10).setTextColor(...theme.textPDF);
        rightY = drawWrappedText(doc, proj.technologies.join(', '), col2X, rightY, col2Width) + LINE_PADDING;
        addClickableLink(doc, proj.link, col2X, rightY, theme.primaryPDF);
        rightY += doc.getFontSize() + 8;
        doc.setFont('helvetica', 'normal').setFontSize(9);
        proj.description.forEach(d => {
            rightY = drawWrappedText(doc, `• ${d}`, col2X + 10, rightY, col2Width - 10) + LINE_PADDING;
        });

        return Math.max(leftY, rightY);
    });

    drawSection('Education', () => {
        data.educations.forEach(edu => {
            const leftText = `${edu.institution} - ${edu.degree}`;
            const rightText = edu.duration;
            y = checkPageBreak(calculateWrappedTextHeight(doc, leftText, contentWidth - 60) + ITEM_PADDING, y);
            
            doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...theme.secondaryTextPDF);
            doc.text(rightText, pageWidth - margin, y, { align: 'right' });

            const rightTextWidth = doc.getStringUnitWidth(rightText) * 9 / doc.internal.scaleFactor;
            const maxLeftWidth = contentWidth - rightTextWidth - 10;
            
            doc.setFont('helvetica', 'bold').setFontSize(10).setTextColor(...theme.textPDF);
            const leftHeight = calculateWrappedTextHeight(doc, leftText, maxLeftWidth);
            drawWrappedText(doc, leftText, margin, y, maxLeftWidth);
            y += leftHeight + ITEM_PADDING;
        });
    });
};
const generateTechnicalTxt = (data: ResumeData) => {
    let content = `${data.personalDetails.name}\n${data.personalDetails.location} | ${data.personalDetails.email} | ${data.personalDetails.phone} | ${data.personalDetails.link}\n\n`;
    content += `SUMMARY\n-----------\n${data.summary}\n\n`;
    content += `SKILLS\n-----------\n${data.skills.join(', ')}\n\n`;
    content += `EXPERIENCE\n-----------\n`;
    data.experiences.forEach(exp => {
        content += `${exp.company} (${exp.duration}) - ${exp.role}\n`;
        exp.description.forEach(d => content += `  - ${d}\n`);
        content += '\n';
    });
    content += `PROJECTS\n-----------\n`;
    data.projects.forEach(proj => {
        content += `${proj.name} (${proj.duration})\n`;
        content += `  Technologies: ${proj.technologies.join(', ')}\n`;
        if (proj.link) content += `  Link: ${proj.link}\n`;
        proj.description.forEach(d => content += `  - ${d}\n`);
        content += '\n';
    });
    content += `EDUCATION\n-----------\n`;
    data.educations.forEach(edu => {
        content += `${edu.institution} - ${edu.degree} (${edu.duration})\n`;
    });
    return content;
};

// ACADEMIC
const generateAcademicPDF = (doc: any, data: ResumeData, theme: ColorTheme) => {
    const margin = 50;
    const pageWidth = doc.internal.pageSize.getWidth();
    const contentWidth = pageWidth - margin * 2;
    let y = margin;
    const checkPageBreak = createPageBreakChecker(doc, margin);

    // Header
    doc.setFont('times', 'bold').setFontSize(22).setTextColor(...theme.textPDF);
    y = drawWrappedText(doc, data.personalDetails.name, pageWidth/2, y, contentWidth, {align: 'center'});
    y += 5;
    doc.setFont('times', 'normal').setFontSize(9).setTextColor(...theme.secondaryTextPDF);
    const contactInfo = `${data.personalDetails.location} | ${data.personalDetails.email} | ${data.personalDetails.phone} | ${data.personalDetails.link}`;
    y = drawWrappedText(doc, contactInfo, pageWidth/2, y, contentWidth, {align: 'center'});
    y += 20;

    const drawSection = (title: string, content: () => void) => {
        y = checkPageBreak(40, y);
        doc.setFont('times', 'bold').setFontSize(11).setTextColor(...theme.primaryPDF);
        doc.text(title.toUpperCase(), margin, y);
        doc.setDrawColor(...theme.primaryPDF).setLineWidth(0.5).line(margin, y + 2, margin + doc.getStringUnitWidth(title) * 11, y + 2);
        y += 20;
        content();
        y += SECTION_PADDING;
    };

    drawSection('Research Interests', () => {
        doc.setFont('times', 'normal').setFontSize(10);
        y = drawWrappedText(doc, data.summary, margin, y, contentWidth);
    });

    drawSection('Education', () => {
        data.educations.forEach(edu => {
            const leftText = `${edu.institution} - ${edu.degree}`;
            const rightText = edu.duration;
            y = checkPageBreak(calculateWrappedTextHeight(doc, leftText, contentWidth - 60) + ITEM_PADDING, y);
            
            doc.setFont('times', 'normal').setFontSize(9).setTextColor(...theme.secondaryTextPDF);
            doc.text(rightText, pageWidth - margin, y, { align: 'right' });
            
            const rightTextWidth = doc.getStringUnitWidth(rightText) * 9 / doc.internal.scaleFactor;
            const maxLeftWidth = contentWidth - rightTextWidth - 10;

            doc.setFont('times', 'bold').setFontSize(10).setTextColor(...theme.textPDF);
            const leftHeight = calculateWrappedTextHeight(doc, leftText, maxLeftWidth);
            drawWrappedText(doc, leftText, margin, y, maxLeftWidth);
            y += leftHeight + ITEM_PADDING;
        });
    });

    drawSection('Research & Teaching Experience', () => {
        data.experiences.forEach(exp => {
            y = checkPageBreak(50, y);
            const rightText = exp.duration;
            const leftText = exp.role;

            doc.setFont('times', 'normal').setFontSize(9).setTextColor(...theme.secondaryTextPDF);
            doc.text(rightText, pageWidth - margin, y, { align: 'right' });

            const rightTextWidth = doc.getStringUnitWidth(rightText) * 9 / doc.internal.scaleFactor;
            const maxLeftWidth = contentWidth - rightTextWidth - 10;
            
            doc.setFont('times', 'bold').setFontSize(11).setTextColor(...theme.textPDF);
            const leftHeight = calculateWrappedTextHeight(doc, leftText, maxLeftWidth);
            drawWrappedText(doc, leftText, margin, y, maxLeftWidth);
            y += leftHeight + 3;

            doc.setFont('times', 'italic').setFontSize(10);
            y = drawWrappedText(doc, exp.company, margin, y, contentWidth) + 10;
            
            doc.setFont('times', 'normal').setFontSize(10);
            exp.description.forEach(d => {
                const descHeight = calculateWrappedTextHeight(doc, `• ${d}`, contentWidth - 10);
                y = checkPageBreak(descHeight + LINE_PADDING, y);
                y = drawWrappedText(doc, `• ${d}`, margin + 10, y, contentWidth - 10) + LINE_PADDING;
            });
            y += ITEM_PADDING;
        });
    });

    drawSection('Publications & Projects', () => {
        data.projects.forEach(proj => {
            y = checkPageBreak(50, y);
            const rightText = proj.duration;
            const leftText = proj.name;
            
            doc.setFont('times', 'normal').setFontSize(9).setTextColor(...theme.secondaryTextPDF);
            doc.text(rightText, pageWidth - margin, y, { align: 'right' });

            const rightTextWidth = doc.getStringUnitWidth(rightText) * 9 / doc.internal.scaleFactor;
            const maxLeftWidth = contentWidth - rightTextWidth - 10;

            doc.setFont('times', 'bold').setFontSize(11).setTextColor(...theme.textPDF);
            const leftHeight = calculateWrappedTextHeight(doc, leftText, maxLeftWidth);
            drawWrappedText(doc, leftText, margin, y, maxLeftWidth);
            y += leftHeight + 3;

            doc.setFont('times', 'italic').setFontSize(10);
            y = drawWrappedText(doc, proj.technologies.join(', '), margin, y, contentWidth) + LINE_PADDING;
            
            addClickableLink(doc, proj.link, margin, y, theme.primaryPDF);
            y += doc.getFontSize() + 10;
            
            doc.setFont('times', 'normal').setFontSize(10);
            proj.description.forEach(d => {
                const descHeight = calculateWrappedTextHeight(doc, `• ${d}`, contentWidth - 10);
                y = checkPageBreak(descHeight + LINE_PADDING, y);
                y = drawWrappedText(doc, `• ${d}`, margin + 10, y, contentWidth - 10) + LINE_PADDING;
            });
            y += ITEM_PADDING;
        });
    });

    drawSection('Technical Skills', () => {
        doc.setFont('times', 'normal').setFontSize(10);
        y = drawWrappedText(doc, data.skills.join(', '), margin, y, contentWidth);
    });
};
const generateAcademicTxt = (data: ResumeData) => {
    let content = `${data.personalDetails.name}\n${data.personalDetails.location} | ${data.personalDetails.email} | ${data.personalDetails.phone} | ${data.personalDetails.link}\n\n`;
    content += `RESEARCH INTERESTS\n${'-'.repeat(20)}\n${data.summary}\n\n`;
    content += `EDUCATION\n${'-'.repeat(20)}\n`;
    data.educations.forEach(edu => {
        content += `${edu.institution} - ${edu.degree} (${edu.duration})\n`;
    });
    content += `\nRESEARCH & TEACHING EXPERIENCE\n${'-'.repeat(30)}\n`;
    data.experiences.forEach(exp => {
        content += `${exp.role} | ${exp.company} | ${exp.duration}\n`;
        exp.description.forEach(d => content += `  - ${d}\n`);
        content += '\n';
    });
    content += `PUBLICATIONS & PROJECTS\n${'-'.repeat(25)}\n`;
    data.projects.forEach(proj => {
        content += `${proj.name} | ${proj.duration}\n`;
        content += `  Authors/Tech: ${proj.technologies.join(', ')}\n`;
        if (proj.link) content += `  Link/DOI: ${proj.link}\n`;
        proj.description.forEach(d => content += `  - ${d}\n`);
        content += '\n';
    });
    content += `TECHNICAL SKILLS\n${'-'.repeat(20)}\n${data.skills.join(', ')}\n`;
    return content;
};


const CollapsibleSection: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => {
    const [isOpen, setIsOpen] = useState(true);
    return (
        <div className="border-b border-slate-700">
            <button onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center p-4 text-left">
                <div className="flex items-center gap-3">
                    {icon}
                    <h4 className="font-semibold text-slate-100">{title}</h4>
                </div>
                <ChevronDownIcon className={`h-5 w-5 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && <div className="p-4 pt-0">{children}</div>}
        </div>
    );
};


interface ResumeEditorProps {
    initialResumeData: ResumeData;
}

const ResumeEditor: React.FC<ResumeEditorProps> = ({ initialResumeData }) => {
    const [resumeData, setResumeData] = useState<ResumeData>(initialResumeData);
    const [jobDescription, setJobDescription] = useState('');
    const [selectedTemplate, setSelectedTemplate] = useState<Template>(Template.Classic);
    const [selectedTheme, setSelectedTheme] = useState<ColorTheme>(themes[3]);
    const [isLoading, setIsLoading] = useState<string | null>(null);
    const [useThinkingMode, setUseThinkingMode] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleAITask = async (task: 'tailor' | 'improve') => {
        if (!jobDescription.trim()) {
            setError("Please provide a job description before using AI actions.");
            return;
        }
        setError(null);
        setIsLoading(task === 'tailor' ? 'Tailoring with AI...' : 'Improving ATS score...');
        try {
            const updatedResume = task === 'tailor'
                ? await tailorResume(resumeData, jobDescription, useThinkingMode)
                : await improveATS(resumeData, jobDescription, useThinkingMode);
            setResumeData(updatedResume);
        } catch (err) {
            console.error(err);
            setError(`An AI error occurred. The model may have returned an invalid format. Please try again.`);
        } finally {
            setIsLoading(null);
        }
    };
    
    const handleDataChange = (path: string, value: string) => {
        setResumeData(prevData => {
            const newData = JSON.parse(JSON.stringify(prevData));
            let current: any = newData;
            const keys = path.split('.');
            const lastKey = keys.pop();
            if (!lastKey) return newData;

            for (const key of keys) {
                current = current[key];
                 if (current === undefined) {
                    console.error("Invalid path for data change:", path);
                    return prevData;
                 }
            }
            
            if (lastKey === 'skills' || lastKey === 'technologies') {
                current[lastKey] = value.split(',').map(s => s.trim()).filter(Boolean);
            } else {
                current[lastKey] = value;
            }
            return newData;
        });
    };

    const handleDownloadPdf = async () => {
        setIsLoading("Generating PDF...");
        setError(null);
        try {
            await generatePdfFromData(resumeData, selectedTemplate, selectedTheme);
        } catch (err) {
            console.error("PDF generation failed", err);
            const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
            setError(`Could not generate PDF. ${errorMessage}`);
        } finally {
            setIsLoading(null);
        }
    };
    
    const handleDownloadTxt = () => {
        setIsLoading("Generating TXT...");
        try {
            const content = generateTxtFromData(resumeData, selectedTemplate);
            const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `${selectedTemplate.toLowerCase()}_resume.txt`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (err) {
            console.error("TXT generation failed", err);
            const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
            setError(`Could not generate TXT file. ${errorMessage}`);
        } finally {
            setIsLoading(null);
        }
    };

    const renderTemplate = () => {
        const props = { data: resumeData, onDataChange: handleDataChange, theme: selectedTheme };
        switch (selectedTemplate) {
            case Template.Creative: return <CreativeTemplate {...props} />;
            case Template.Classic: return <ClassicTemplate {...props} />;
            case Template.Minimalist: return <MinimalistTemplate {...props} />;
            case Template.Executive: return <ExecutiveTemplate {...props} />;
            case Template.Technical: return <TechnicalTemplate {...props} />;
            case Template.Academic: return <AcademicTemplate {...props} />;
            case Template.Modern:
            default: return <ModernTemplate {...props} />;
        }
    };
    
    return (
        <div className="flex flex-col lg:flex-row gap-8">
            <aside className="lg:w-1/3 xl:w-1/4 bg-slate-800 rounded-2xl self-start lg:sticky lg:top-24 overflow-hidden">
                <div className="bg-slate-800">
                    <CollapsibleSection title="AI Actions" icon={<BotIcon className="h-5 w-5 text-cyan-400" />}>
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="job-description" className="block text-sm font-medium text-slate-300 mb-2">Target Job Description</label>
                                <textarea
                                    id="job-description"
                                    rows={6}
                                    value={jobDescription}
                                    onChange={(e) => setJobDescription(e.target.value)}
                                    className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-sm text-slate-200 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition"
                                    placeholder="Paste the job description here to enable AI features..."
                                />
                            </div>
                            <div className="space-y-3">
                                <button onClick={() => handleAITask('tailor')} disabled={!!isLoading || !jobDescription} className="w-full flex items-center justify-center gap-2 px-4 py-2 font-semibold text-white bg-cyan-600 hover:bg-cyan-500 rounded-md transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed">
                                    <TargetIcon className="h-5 w-5" /> Tailor to Job
                                </button>
                                <button onClick={() => handleAITask('improve')} disabled={!!isLoading || !jobDescription} className="w-full flex items-center justify-center gap-2 px-4 py-2 font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-md transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed">
                                    <Wand2Icon className="h-5 w-5" /> Improve ATS Score
                                </button>
                            </div>
                             <div className="bg-slate-700/50 p-3 rounded-lg">
                                <div className="flex items-center justify-between">
                                    <label htmlFor="thinking-mode" className="flex items-center gap-2 text-sm font-medium text-slate-200 cursor-pointer">
                                        <BrainCircuitIcon className="h-5 w-5 text-cyan-400" /> Advanced AI
                                    </label>
                                    <input id="thinking-mode" type="checkbox" checked={useThinkingMode} onChange={(e) => setUseThinkingMode(e.target.checked)} className="h-4 w-4 rounded border-slate-500 bg-slate-800 text-cyan-600 focus:ring-cyan-500" />
                                </div>
                                <p className="text-xs text-slate-400 mt-2">Uses Gemini 2.5 Pro for higher quality results. May be slower.</p>
                            </div>
                        </div>
                    </CollapsibleSection>
                    
                    <CollapsibleSection title="Appearance" icon={<LayoutTemplateIcon className="h-5 w-5 text-cyan-400" />}>
                         <div className="space-y-4">
                             <div>
                                <h4 className="text-sm font-medium text-slate-300 mb-3">Template</h4>
                                <div className="grid grid-cols-2 gap-2">
                                    {Object.values(Template).map(t => (
                                        <button key={t} onClick={() => setSelectedTemplate(t)} className={`p-1 rounded-md transition-all border-2 ${selectedTemplate === t ? 'border-cyan-500' : 'border-transparent hover:border-slate-600'}`}>
                                            <div className="bg-slate-700 h-16 w-full rounded flex items-center justify-center text-xs text-slate-300">{t}</div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                             <div>
                                <h4 className="text-sm font-medium text-slate-300 mb-3">Color Scheme</h4>
                                <div className="flex flex-wrap gap-3">
                                    {themes.map(theme => (
                                         <button key={theme.name} onClick={() => setSelectedTheme(theme)} className={`h-8 w-8 rounded-full border-2 transition-transform transform hover:scale-110 ${selectedTheme.name === theme.name ? 'border-white' : 'border-slate-600'}`} style={{ backgroundColor: `rgb(${theme.primaryPDF.join(',')})` }} aria-label={`Select ${theme.name} theme`}></button>
                                    ))}
                                </div>
                            </div>
                         </div>
                    </CollapsibleSection>
                    
                    <CollapsibleSection title="Export" icon={<DownloadIcon className="h-5 w-5 text-cyan-400" />}>
                        <div className="flex gap-3">
                             <button onClick={handleDownloadPdf} disabled={!!isLoading} className="w-full flex items-center justify-center gap-2 px-4 py-3 font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-md transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed">
                                <DownloadIcon className="h-5 w-5" /> PDF
                            </button>
                            <button onClick={handleDownloadTxt} disabled={!!isLoading} className="w-full flex items-center justify-center gap-2 px-4 py-3 font-bold text-white bg-slate-600 hover:bg-slate-500 rounded-md transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed">
                                <FileTextIcon className="h-5 w-5" /> TXT
                            </button>
                        </div>
                    </CollapsibleSection>
                </div>
                 { (isLoading || error) &&
                    <div className="p-4 pt-0">
                        {isLoading && <p className="text-center text-sm text-slate-300 mt-4 animate-pulse">{isLoading}</p>}
                        {error && (
                            <div className="bg-red-900/50 border border-red-700 text-red-300 px-3 py-2 rounded-md mt-4 text-sm flex items-start gap-2">
                                <AlertCircleIcon className="h-4 w-4 mt-0.5 flex-shrink-0"/>
                                <span>{error}</span>
                            </div>
                        )}
                    </div>
                 }
            </aside>
            
            <div className="flex-1 min-w-0">
                <div className="shadow-2xl rounded-lg overflow-hidden">
                   <div className="relative">
                        {isLoading && (
                            <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-10">
                                <div className="flex flex-col items-center gap-2">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                                    <p className="text-white font-semibold">{isLoading}</p>
                                </div>
                            </div>
                        )}
                        <div className="overflow-y-auto max-h-[calc(100vh-8rem)]">
                            {renderTemplate()}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResumeEditor;