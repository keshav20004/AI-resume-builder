export interface PersonalDetails {
    name: string;
    email: string;
    phone: string;
    location: string;
    link: string;
}

export interface Experience {
    company: string;
    role: string;
    duration: string;
    description: string[];
}

export interface Project {
    name: string;
    duration: string;
    technologies: string[];
    description: string[];
    link?: string;
}

export interface Education {
    institution: string;
    degree: string;
    duration: string;
}

export interface ResumeData {
    personalDetails: PersonalDetails;
    summary: string;
    experiences: Experience[];
    projects: Project[];
    educations: Education[];
    skills: string[];
}

export enum Template {
    Modern = 'Modern',
    Creative = 'Creative',
    Classic = 'Classic',
    Minimalist = 'Minimalist',
    Executive = 'Executive',
    Technical = 'Technical',
    Academic = 'Academic',
}

export interface ColorTheme {
    name: string;
    primary: string;
    secondary: string;
    text: string;
    background: string;
    primaryPDF: [number, number, number];
    textPDF: [number, number, number];
    secondaryTextPDF: [number, number, number];
    backgroundPDF: [number, number, number];
}