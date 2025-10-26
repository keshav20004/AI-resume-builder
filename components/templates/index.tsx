

import React from 'react';
import { ResumeData, ColorTheme } from '../../types';
import { MailIcon, PhoneIcon, MapPinIcon, LinkIcon } from '../icons';

// --- Reusable Editable Field Component ---
interface EditableFieldProps {
  value: string | undefined;
  onSave: (path: string, value: string) => void;
  path: string;
  as?: React.ElementType;
  className?: string;
  tooltip?: string;
}

const EditableField: React.FC<EditableFieldProps> = ({ value, onSave, path, as: Component = 'span', className, tooltip }) => {
  const ref = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    if (ref.current && ref.current.innerText !== value) {
      ref.current.innerText = value || '';
    }
  }, [value]);

  const handleBlur = () => {
    if (ref.current && ref.current.innerText !== value) {
      onSave(path, ref.current.innerText.trim());
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLElement>) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, text);
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Enter' && Component !== 'p' && Component !== 'li') {
        e.preventDefault();
        e.currentTarget.blur();
    }
  };

  return (
    <Component
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      onBlur={handleBlur}
      onPaste={handlePaste}
      onKeyDown={handleKeyDown}
      title={tooltip}
      className={`${className} focus:outline-none focus:bg-cyan-100/50 focus:ring-1 focus:ring-cyan-400 rounded-sm transition-all -mx-1 px-1 cursor-text`}
      dangerouslySetInnerHTML={{ __html: value || '' }}
    />
  );
};

interface SectionHeaderProps {
    children: React.ReactNode;
    theme?: ColorTheme; // Making theme optional for templates with hardcoded colors
    className?: string;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({ children, theme, className }) => {
    const defaultClasses = `text-xl font-bold border-b-2 pb-2 mb-4 uppercase tracking-wider`;
    const themeClass = theme ? `${theme.primary} border-current` : `text-amber-400 border-amber-400`;
    return <h2 className={`${defaultClasses} ${themeClass} ${className}`}>{children}</h2>
};


interface TemplateProps {
  data: ResumeData;
  onDataChange: (path: string, value: string) => void;
  theme: ColorTheme;
}

export const ModernTemplate: React.FC<TemplateProps> = ({ data, onDataChange, theme }) => {
  return (
    <div className={`w-full flex p-8 font-serif ${theme.background} ${theme.text}`}>
      <div className="w-1/3 bg-gray-100 p-6">
        <EditableField as="h1" className={`text-4xl font-bold ${theme.primary} mb-2`} value={data.personalDetails.name} onSave={onDataChange} path="personalDetails.name" tooltip="Your full name" />
        <div className="space-y-3 text-sm text-gray-600">
          <p className="flex items-center gap-2"><MailIcon className={`h-4 w-4 ${theme.primary}`} /> <EditableField value={data.personalDetails.email} onSave={onDataChange} path="personalDetails.email" tooltip="Your email address" /></p>
          <p className="flex items-center gap-2"><PhoneIcon className={`h-4 w-4 ${theme.primary}`} /> <EditableField value={data.personalDetails.phone} onSave={onDataChange} path="personalDetails.phone" tooltip="Your phone number" /></p>
          <p className="flex items-center gap-2"><MapPinIcon className={`h-4 w-4 ${theme.primary}`} /> <EditableField value={data.personalDetails.location} onSave={onDataChange} path="personalDetails.location" tooltip="Your city and state" /></p>
          <p className="flex items-center gap-2"><LinkIcon className={`h-4 w-4 ${theme.primary}`} /> <EditableField value={data.personalDetails.link} onSave={onDataChange} path="personalDetails.link" tooltip="Link to your LinkedIn or portfolio" /></p>
        </div>
        <hr className="my-6 border-gray-300" />
        <div>
          <h2 className={`text-lg font-bold ${theme.primary} uppercase tracking-wider mb-3`}>Skills</h2>
          <EditableField as="p" className="text-sm" value={data.skills.join(', ')} onSave={onDataChange} path="skills" tooltip="Comma-separated list of your skills" />
        </div>
        <hr className="my-6 border-gray-300" />
        <div>
          <h2 className={`text-lg font-bold ${theme.primary} uppercase tracking-wider mb-3`}>Education</h2>
          {data.educations.map((edu, i) => (
            <div key={i} className="text-sm mb-3">
              <EditableField as="h3" className="font-bold text-gray-800" value={edu.institution} onSave={onDataChange} path={`educations.${i}.institution`} tooltip="Name of the institution" />
              <EditableField as="p" className="text-gray-600" value={edu.degree} onSave={onDataChange} path={`educations.${i}.degree`} tooltip="Your degree or field of study" />
              <EditableField as="p" className="text-xs text-gray-500" value={edu.duration} onSave={onDataChange} path={`educations.${i}.duration`} tooltip="Dates of attendance" />
            </div>
          ))}
        </div>
      </div>
      <div className="w-2/3 p-6 pl-8">
        <div>
          <SectionHeader theme={theme}>Summary</SectionHeader>
          <EditableField as="p" className="text-sm text-gray-700 leading-relaxed" value={data.summary} onSave={onDataChange} path="summary" tooltip="Your professional summary" />
        </div>
        <div className="mt-8">
          <SectionHeader theme={theme}>Experience</SectionHeader>
          {data.experiences.map((exp, i) => (
            <div key={i} className="mb-5">
              <EditableField as="h3" className="text-lg font-bold text-gray-900" value={exp.role} onSave={onDataChange} path={`experiences.${i}.role`} tooltip="Your job title" />
              <div className="flex justify-between items-baseline text-sm">
                <EditableField as="p" className={`font-semibold ${theme.primary}`} value={exp.company} onSave={onDataChange} path={`experiences.${i}.company`} tooltip="Company name" />
                <EditableField as="p" className="text-gray-500" value={exp.duration} onSave={onDataChange} path={`experiences.${i}.duration`} tooltip="Dates of employment" />
              </div>
              <ul className="list-disc pl-5 mt-2 space-y-1 text-sm text-gray-700">
                {exp.description.map((desc, j) => <li key={j}><EditableField value={desc} onSave={onDataChange} path={`experiences.${i}.description.${j}`} tooltip="Describe your responsibilities and achievements" /></li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-8">
            <SectionHeader theme={theme}>Projects</SectionHeader>
            {data.projects.map((proj, i) => (
                <div key={i} className="mb-5">
                    <EditableField as="h3" className="text-lg font-bold text-gray-900" value={proj.name} onSave={onDataChange} path={`projects.${i}.name`} tooltip="Project name" />
                    <div className="flex justify-between items-baseline text-sm">
                        <EditableField as="p" className={`font-semibold ${theme.primary}`} value={proj.technologies.join(', ')} onSave={onDataChange} path={`projects.${i}.technologies`} tooltip="Comma-separated list of technologies used" />
                        <EditableField as="p" className="text-gray-500" value={proj.duration} onSave={onDataChange} path={`projects.${i}.duration`} tooltip="Project duration" />
                    </div>
                    <p className="text-sm text-cyan-600"><EditableField value={proj.link} onSave={onDataChange} path={`projects.${i}.link`} tooltip="Project link (GitHub, live demo, etc.)" /></p>
                    <ul className="list-disc pl-5 mt-2 space-y-1 text-sm text-gray-700">
                        {proj.description.map((desc, j) => <li key={j}><EditableField value={desc} onSave={onDataChange} path={`projects.${i}.description.${j}`} tooltip="Describe your contribution to the project" /></li>)}
                    </ul>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export const CreativeTemplate: React.FC<TemplateProps> = ({ data, onDataChange, theme }) => {
    return (
        <div className="w-full flex flex-col p-8 font-sans bg-gray-800 text-white">
            <header className="text-center border-b-2 border-amber-400 pb-6 mb-6">
                <EditableField as="h1" className="text-5xl font-extrabold tracking-tight text-amber-400" value={data.personalDetails.name} onSave={onDataChange} path="personalDetails.name" tooltip="Your full name" />
                <div className="flex justify-center gap-6 mt-4 text-sm text-gray-300">
                    <EditableField as="span" value={data.personalDetails.email} onSave={onDataChange} path="personalDetails.email" tooltip="Your email address" />
                    <span>&bull;</span>
                    <EditableField as="span" value={data.personalDetails.phone} onSave={onDataChange} path="personalDetails.phone" tooltip="Your phone number" />
                    <span>&bull;</span>
                    <EditableField as="span" value={data.personalDetails.location} onSave={onDataChange} path="personalDetails.location" tooltip="Your city and state" />
                </div>
                 <EditableField as="a" href={`https://${data.personalDetails.link}`} className="text-amber-300 hover:text-amber-200 text-sm mt-2 inline-block" value={data.personalDetails.link} onSave={onDataChange} path="personalDetails.link" tooltip="Link to your LinkedIn or portfolio" />
            </header>
            <main className="flex-grow grid grid-cols-3 gap-8">
                <div className="col-span-2">
                    <SectionHeader className="text-2xl tracking-wide">PROFESSIONAL SUMMARY</SectionHeader>
                    <EditableField as="p" className="text-gray-200 text-sm leading-relaxed" value={data.summary} onSave={onDataChange} path="summary" tooltip="Your professional summary" />
                    
                    <SectionHeader className="text-2xl tracking-wide mt-6">WORK EXPERIENCE</SectionHeader>
                    {data.experiences.map((exp, i) => (
                        <div key={i} className="mb-4">
                            <h3 className="text-lg font-semibold text-white">
                                <EditableField value={exp.role} onSave={onDataChange} path={`experiences.${i}.role`} tooltip="Your job title" /> at <EditableField value={exp.company} onSave={onDataChange} path={`experiences.${i}.company`} tooltip="Company name" />
                            </h3>
                            <EditableField as="p" className="text-sm text-gray-400 mb-1" value={exp.duration} onSave={onDataChange} path={`experiences.${i}.duration`} tooltip="Dates of employment" />
                            <ul className="list-disc pl-5 space-y-1 text-sm text-gray-300">
                                {exp.description.map((d, j) => <li key={j}><EditableField value={d} onSave={onDataChange} path={`experiences.${i}.description.${j}`} tooltip="Describe your responsibilities and achievements" /></li>)}
                            </ul>
                        </div>
                    ))}

                    <SectionHeader className="text-2xl tracking-wide mt-6">PROJECTS</SectionHeader>
                    {data.projects.map((proj, i) => (
                        <div key={i} className="mb-4">
                            <h3 className="text-lg font-semibold text-white"><EditableField value={proj.name} onSave={onDataChange} path={`projects.${i}.name`} tooltip="Project name" /></h3>
                            <EditableField as="p" className="text-sm text-gray-400" value={proj.duration} onSave={onDataChange} path={`projects.${i}.duration`} tooltip="Project duration" />
                            <p className="text-sm text-amber-300 my-1"><EditableField value={proj.technologies.join(', ')} onSave={onDataChange} path={`projects.${i}.technologies`} tooltip="Comma-separated list of technologies used" /></p>
                            <p className="text-sm text-cyan-400 hover:text-cyan-300"><EditableField value={proj.link} onSave={onDataChange} path={`projects.${i}.link`} tooltip="Project link (GitHub, live demo, etc.)" /></p>
                            <ul className="list-disc pl-5 space-y-1 text-sm text-gray-300 mt-1">
                                {proj.description.map((d, j) => <li key={j}><EditableField value={d} onSave={onDataChange} path={`projects.${i}.description.${j}`} tooltip="Describe your contribution to the project" /></li>)}
                            </ul>
                        </div>
                    ))}
                </div>
                <div className="col-span-1">
                    <SectionHeader className="text-2xl tracking-wide">SKILLS</SectionHeader>
                    <div className="mb-6">
                        <EditableField as="p" value={data.skills.join(', ')} onSave={onDataChange} path="skills" tooltip="Comma-separated list of your skills" className="flex flex-wrap gap-2 text-amber-300 text-xs font-semibold" />
                    </div>
                    
                    <SectionHeader className="text-2xl tracking-wide">EDUCATION</SectionHeader>
                    {data.educations.map((edu, i) => (
                        <div key={i} className="mb-3">
                            <EditableField as="h3" className="font-bold text-white" value={edu.institution} onSave={onDataChange} path={`educations.${i}.institution`} tooltip="Name of the institution" />
                            <EditableField as="p" className="text-gray-300" value={edu.degree} onSave={onDataChange} path={`educations.${i}.degree`} tooltip="Your degree or field of study" />
                            <EditableField as="p" className="text-xs text-gray-400" value={edu.duration} onSave={onDataChange} path={`educations.${i}.duration`} tooltip="Dates of attendance" />
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );
};

export const ClassicTemplate: React.FC<TemplateProps> = ({ data, onDataChange }) => {
    // FIX: Changed Header component from a function declaration to a const to avoid potential compiler issues with components defined inside other components.
    // FIX: Made children prop optional to prevent type errors.
    const Header = ({ children }: { children?: React.ReactNode }) => {
        return <h2 className="text-lg font-bold border-b-2 border-black pb-1 mb-2 tracking-wider">{children}</h2>;
    };
    
    return (
        <div className="w-full p-10 font-serif bg-white text-black">
            <div className="text-center mb-8">
                <EditableField as="h1" className="text-4xl font-bold tracking-widest" value={data.personalDetails.name} onSave={onDataChange} path="personalDetails.name" tooltip="Your full name" />
                <p className="text-sm mt-2">
                    <EditableField value={data.personalDetails.location} onSave={onDataChange} path="personalDetails.location" tooltip="Your city and state" /> | <EditableField value={data.personalDetails.phone} onSave={onDataChange} path="personalDetails.phone" tooltip="Your phone number" /> | <EditableField value={data.personalDetails.email} onSave={onDataChange} path="personalDetails.email" tooltip="Your email address" /> | <EditableField value={data.personalDetails.link} onSave={onDataChange} path="personalDetails.link" tooltip="Link to your LinkedIn or portfolio" />
                </p>
            </div>

            <div className="mb-6">
                <Header>SUMMARY</Header>
                <EditableField as="p" className="text-sm" value={data.summary} onSave={onDataChange} path="summary" tooltip="Your professional summary" />
            </div>

            <div className="mb-6">
                <Header>EXPERIENCE</Header>
                {data.experiences.map((exp, i) => (
                    <div key={i} className="mb-4">
                        <div className="flex justify-between items-end">
                            <h3 className="text-md font-bold">
                                <EditableField value={exp.role} onSave={onDataChange} path={`experiences.${i}.role`} tooltip="Your job title" />, <EditableField as="span" className="font-normal" value={exp.company} onSave={onDataChange} path={`experiences.${i}.company`} tooltip="Company name" />
                            </h3>
                            <EditableField as="p" className="text-sm" value={exp.duration} onSave={onDataChange} path={`experiences.${i}.duration`} tooltip="Dates of employment" />
                        </div>
                        <ul className="list-disc pl-6 mt-1 text-sm space-y-1">
                            {exp.description.map((d, j) => <li key={j}><EditableField value={d} onSave={onDataChange} path={`experiences.${i}.description.${j}`} tooltip="Describe your responsibilities and achievements" /></li>)}
                        </ul>
                    </div>
                ))}
            </div>
            
            <div className="mb-6">
                <Header>PROJECTS</Header>
                {data.projects.map((proj, i) => (
                    <div key={i} className="mb-4">
                        <div className="flex justify-between items-end">
                            <h3 className="text-md font-bold">
                                <EditableField value={proj.name} onSave={onDataChange} path={`projects.${i}.name`} tooltip="Project name" />
                            </h3>
                            <EditableField as="p" className="text-sm" value={proj.duration} onSave={onDataChange} path={`projects.${i}.duration`} tooltip="Project duration" />
                        </div>
                        <p className="text-sm italic"><EditableField value={proj.technologies.join(', ')} onSave={onDataChange} path={`projects.${i}.technologies`} tooltip="Comma-separated list of technologies used" /></p>
                        <p className="text-sm text-cyan-700 hover:underline"><EditableField value={proj.link} onSave={onDataChange} path={`projects.${i}.link`} tooltip="Project link (GitHub, live demo, etc.)" /></p>
                        <ul className="list-disc pl-6 mt-1 text-sm space-y-1">
                            {proj.description.map((d, j) => <li key={j}><EditableField value={d} onSave={onDataChange} path={`projects.${i}.description.${j}`} tooltip="Describe your contribution to the project" /></li>)}
                        </ul>
                    </div>
                ))}
            </div>

            <div className="mb-6">
                <Header>EDUCATION</Header>
                {data.educations.map((edu, i) => (
                    <div key={i} className="flex justify-between items-end mb-2">
                        <h3 className="text-md font-bold">
                            <EditableField value={edu.institution} onSave={onDataChange} path={`educations.${i}.institution`} tooltip="Name of the institution" />, <EditableField as="span" className="font-normal" value={edu.degree} onSave={onDataChange} path={`educations.${i}.degree`} tooltip="Your degree or field of study" />
                        </h3>
                        <EditableField as="p" className="text-sm" value={edu.duration} onSave={onDataChange} path={`educations.${i}.duration`} tooltip="Dates of attendance" />
                    </div>
                ))}
            </div>

            <div>
                <Header>SKILLS</Header>
                <EditableField as="p" className="text-sm" value={data.skills.join(', ')} onSave={onDataChange} path="skills" tooltip="Comma-separated list of your skills" />
            </div>
        </div>
    );
};

export const MinimalistTemplate: React.FC<TemplateProps> = ({ data, onDataChange, theme }) => {
    // FIX: Changed Header component from a function declaration to a const to avoid potential compiler issues with components defined inside other components.
    // FIX: Made children prop optional to prevent type errors.
    const Header = ({ children }: { children?: React.ReactNode }) => {
        return <h2 className="text-sm font-bold uppercase tracking-widest mb-4">{children}</h2>;
    };
    
    return (
    <div className={`w-full p-12 font-sans ${theme.background} ${theme.text}`}>
        <EditableField as="h1" className="text-3xl font-bold tracking-tight mb-1" value={data.personalDetails.name} onSave={onDataChange} path="personalDetails.name" tooltip="Your full name" />
        <div className={`flex gap-x-4 gap-y-1 flex-wrap text-xs ${theme.primary} mb-10`}>
            <EditableField value={data.personalDetails.email} onSave={onDataChange} path="personalDetails.email" tooltip="Your email address" />
            <span>&bull;</span>
            <EditableField value={data.personalDetails.phone} onSave={onDataChange} path="personalDetails.phone" tooltip="Your phone number" />
            <span>&bull;</span>
            <EditableField value={data.personalDetails.location} onSave={onDataChange} path="personalDetails.location" tooltip="Your city and state" />
            <span>&bull;</span>
            <EditableField value={data.personalDetails.link} onSave={onDataChange} path="personalDetails.link" tooltip="Link to your LinkedIn or portfolio" />
        </div>

        <div className="mb-8">
            <EditableField as="p" className="text-sm leading-relaxed" value={data.summary} onSave={onDataChange} path="summary" tooltip="Your professional summary" />
        </div>

        <div className="grid grid-cols-12 gap-8">
            <div className="col-span-4">
                <Header>SKILLS</Header>
                <EditableField as="p" className="text-sm" value={data.skills.join(', ')} onSave={onDataChange} path="skills" tooltip="Comma-separated list of your skills" />
                
                <Header>EDUCATION</Header>
                 {data.educations.map((edu, i) => (
                    <div key={i} className="text-sm mb-3">
                        <EditableField as="h3" className="font-semibold" value={edu.institution} onSave={onDataChange} path={`educations.${i}.institution`} tooltip="Name of the institution" />
                        <EditableField as="p" className="text-gray-600" value={edu.degree} onSave={onDataChange} path={`educations.${i}.degree`} tooltip="Your degree or field of study" />
                        <EditableField as="p" className="text-xs text-gray-500" value={edu.duration} onSave={onDataChange} path={`educations.${i}.duration`} tooltip="Dates of attendance" />
                    </div>
                ))}
            </div>
            <div className="col-span-8">
                <Header>EXPERIENCE</Header>
                 {data.experiences.map((exp, i) => (
                    <div key={i} className="mb-6">
                        <div className="flex justify-between items-baseline">
                            <EditableField as="h3" className="text-md font-semibold" value={exp.role} onSave={onDataChange} path={`experiences.${i}.role`} tooltip="Your job title" />
                            <EditableField as="p" className="text-xs text-gray-500" value={exp.duration} onSave={onDataChange} path={`experiences.${i}.duration`} tooltip="Dates of employment" />
                        </div>
                        <EditableField as="p" className={`text-sm mb-2 ${theme.primary}`} value={exp.company} onSave={onDataChange} path={`experiences.${i}.company`} tooltip="Company name" />
                        <ul className="list-disc pl-5 space-y-1 text-sm text-gray-700">
                            {exp.description.map((desc, j) => <li key={j}><EditableField value={desc} onSave={onDataChange} path={`experiences.${i}.description.${j}`} tooltip="Describe your responsibilities and achievements" /></li>)}
                        </ul>
                    </div>
                ))}

                <Header>PROJECTS</Header>
                 {data.projects.map((proj, i) => (
                    <div key={i} className="mb-6">
                        <div className="flex justify-between items-baseline">
                            <EditableField as="h3" className="text-md font-semibold" value={proj.name} onSave={onDataChange} path={`projects.${i}.name`} tooltip="Project name" />
                            <EditableField as="p" className="text-xs text-gray-500" value={proj.duration} onSave={onDataChange} path={`projects.${i}.duration`} tooltip="Project duration" />
                        </div>
                        <EditableField as="p" className={`text-sm mb-1 ${theme.primary}`} value={proj.technologies.join(', ')} onSave={onDataChange} path={`projects.${i}.technologies`} tooltip="Comma-separated list of technologies used" />
                        <p className="text-sm text-cyan-600 mb-2"><EditableField value={proj.link} onSave={onDataChange} path={`projects.${i}.link`} tooltip="Project link (GitHub, live demo, etc.)" /></p>
                        <ul className="list-disc pl-5 space-y-1 text-sm text-gray-700">
                            {proj.description.map((desc, j) => <li key={j}><EditableField value={desc} onSave={onDataChange} path={`projects.${i}.description.${j}`} tooltip="Describe your contribution to the project" /></li>)}
                        </ul>
                    </div>
                ))}
            </div>
        </div>
    </div>
)};

export const ExecutiveTemplate: React.FC<TemplateProps> = ({ data, onDataChange, theme }) => {
    // FIX: Changed Header component from a function declaration to a const to avoid potential compiler issues with components defined inside other components.
    // FIX: Made children prop optional to prevent type errors.
    const Header = ({ children }: { children?: React.ReactNode }) => {
        return <h2 className="text-sm font-bold uppercase tracking-widest mb-2">{children}</h2>;
    };
    
    return (
    <div className={`w-full p-10 font-serif ${theme.background} ${theme.text}`}>
        <header className={`border-b-4 pb-4 mb-6 border-current ${theme.primary}`}>
            <EditableField as="h1" className="text-5xl font-bold" value={data.personalDetails.name} onSave={onDataChange} path="personalDetails.name" tooltip="Your full name" />
            <div className="flex justify-between mt-2 text-sm">
                <EditableField value={data.personalDetails.location} onSave={onDataChange} path="personalDetails.location" tooltip="Your city and state" />
                <EditableField value={data.personalDetails.phone} onSave={onDataChange} path="personalDetails.phone" tooltip="Your phone number" />
                <EditableField value={data.personalDetails.email} onSave={onDataChange} path="personalDetails.email" tooltip="Your email address" />
                <EditableField value={data.personalDetails.link} onSave={onDataChange} path="personalDetails.link" tooltip="Link to your LinkedIn or portfolio" />
            </div>
        </header>

        <section className="mb-6">
            <Header>PROFESSIONAL SUMMARY</Header>
            <EditableField as="p" className="text-sm" value={data.summary} onSave={onDataChange} path="summary" tooltip="Your professional summary" />
        </section>

        <section className="mb-6">
            <Header>CORE COMPETENCIES</Header>
            <EditableField as="p" className="text-sm" value={data.skills.join('  •  ')} onSave={onDataChange} path="skills" tooltip="List your core skills, separated by ' • '" />
        </section>

        <section>
            <Header>PROFESSIONAL EXPERIENCE</Header>
            {data.experiences.map((exp, i) => (
                <div key={i} className="mb-4">
                    <div className="flex justify-between items-baseline">
                        <h3 className="text-lg font-bold"><EditableField value={exp.role} onSave={onDataChange} path={`experiences.${i}.role`} tooltip="Your job title" /></h3>
                        <EditableField as="p" className="text-sm font-semibold" value={exp.duration} onSave={onDataChange} path={`experiences.${i}.duration`} tooltip="Dates of employment" />
                    </div>
                    <EditableField as="p" className="text-md font-semibold mb-2" value={exp.company} onSave={onDataChange} path={`experiences.${i}.company`} tooltip="Company name" />
                    <ul className="list-disc pl-5 mt-1 text-sm space-y-1">
                        {exp.description.map((d, j) => <li key={j}><EditableField value={d} onSave={onDataChange} path={`experiences.${i}.description.${j}`} tooltip="Describe your responsibilities and achievements" /></li>)}
                    </ul>
                </div>
            ))}
        </section>
        
        <section className="mt-2">
            <Header>PROJECTS</Header>
            {data.projects.map((proj, i) => (
                <div key={i} className="mb-4">
                    <div className="flex justify-between items-baseline">
                        <h3 className="text-lg font-bold"><EditableField value={proj.name} onSave={onDataChange} path={`projects.${i}.name`} tooltip="Project name" /></h3>
                        <EditableField as="p" className="text-sm font-semibold" value={proj.duration} onSave={onDataChange} path={`projects.${i}.duration`} tooltip="Project duration" />
                    </div>
                    <EditableField as="p" className="text-md font-semibold" value={proj.technologies.join(', ')} onSave={onDataChange} path={`projects.${i}.technologies`} tooltip="Comma-separated list of technologies used" />
                    <p className="text-sm text-cyan-700 hover:underline mb-2"><EditableField value={proj.link} onSave={onDataChange} path={`projects.${i}.link`} tooltip="Project link (GitHub, live demo, etc.)" /></p>
                    <ul className="list-disc pl-5 mt-1 text-sm space-y-1">
                        {proj.description.map((d, j) => <li key={j}><EditableField value={d} onSave={onDataChange} path={`projects.${i}.description.${j}`} tooltip="Describe your contribution to the project" /></li>)}
                    </ul>
                </div>
            ))}
        </section>

        <section className="mt-6">
            <Header>EDUCATION</Header>
            {data.educations.map((edu, i) => (
                <div key={i} className="flex justify-between items-baseline text-sm">
                    <h3 className="font-bold"><EditableField value={edu.institution} onSave={onDataChange} path={`educations.${i}.institution`} tooltip="Name of the institution" />, <EditableField as="span" className="font-normal" value={edu.degree} onSave={onDataChange} path={`educations.${i}.degree`} tooltip="Your degree or field of study" /></h3>
                    <EditableField as="p" value={edu.duration} onSave={onDataChange} path={`educations.${i}.duration`} tooltip="Dates of attendance" />
                </div>
            ))}
        </section>
    </div>
)};

export const TechnicalTemplate: React.FC<TemplateProps> = ({ data, onDataChange, theme }) => {
    // FIX: Changed Header component from a function declaration to a const to avoid potential compiler issues with components defined inside other components.
    // FIX: Made children prop optional to prevent type errors.
    const Header = ({ children }: { children?: React.ReactNode }) => {
        return <h2 className={`text-sm font-bold uppercase tracking-widest mb-3 ${theme.primary}`}>{children}</h2>;
    };
    return (
    <div className={`w-full p-8 font-sans ${theme.background} ${theme.text}`}>
        <header className="flex justify-between items-center mb-6">
            <div>
                <EditableField as="h1" className="text-3xl font-bold" value={data.personalDetails.name} onSave={onDataChange} path="personalDetails.name" tooltip="Your full name" />
                <p className="text-sm">
                    <EditableField value={data.personalDetails.location} onSave={onDataChange} path="personalDetails.location" tooltip="Your city and state" />
                </p>
            </div>
            <div className="text-right text-xs space-y-1">
                 <p><EditableField value={data.personalDetails.email} onSave={onDataChange} path="personalDetails.email" tooltip="Your email address" /></p>
                 <p><EditableField value={data.personalDetails.phone} onSave={onDataChange} path="personalDetails.phone" tooltip="Your phone number" /></p>
                 <p><EditableField value={data.personalDetails.link} onSave={onDataChange} path="personalDetails.link" tooltip="Link to your LinkedIn or portfolio" /></p>
            </div>
        </header>

        <hr className="mb-6"/>

        <section className="mb-6">
            <Header>SUMMARY</Header>
            <EditableField as="p" className="text-sm" value={data.summary} onSave={onDataChange} path="summary" tooltip="Your professional summary" />
        </section>

        <section className="mb-6">
            <Header>SKILLS</Header>
            <div className="font-mono text-sm">
                <EditableField value={data.skills.join(', ')} onSave={onDataChange} path="skills" tooltip="Comma-separated list of your skills" />
            </div>
        </section>

        <section className="mb-6">
            <Header>EXPERIENCE</Header>
             {data.experiences.map((exp, i) => (
                <div key={i} className="mb-4 grid grid-cols-4 gap-4">
                    <div className="col-span-1 text-sm">
                        <EditableField as="p" className="font-semibold" value={exp.company} onSave={onDataChange} path={`experiences.${i}.company`} tooltip="Company name" />
                        <EditableField as="p" className="text-xs text-gray-600" value={exp.duration} onSave={onDataChange} path={`experiences.${i}.duration`} tooltip="Dates of employment" />
                    </div>
                    <div className="col-span-3">
                        <EditableField as="h3" className="font-bold" value={exp.role} onSave={onDataChange} path={`experiences.${i}.role`} tooltip="Your job title" />
                        <ul className="list-disc pl-5 mt-1 text-sm space-y-1">
                            {exp.description.map((d, j) => <li key={j}><EditableField value={d} onSave={onDataChange} path={`experiences.${i}.description.${j}`} tooltip="Describe your responsibilities and achievements" /></li>)}
                        </ul>
                    </div>
                </div>
            ))}
        </section>

        <section className="mb-6">
            <Header>PROJECTS</Header>
             {data.projects.map((proj, i) => (
                <div key={i} className="mb-4 grid grid-cols-4 gap-4">
                    <div className="col-span-1 text-sm">
                        <EditableField as="p" className="font-semibold" value={proj.name} onSave={onDataChange} path={`projects.${i}.name`} tooltip="Project name" />
                        <EditableField as="p" className="text-xs text-gray-600" value={proj.duration} onSave={onDataChange} path={`projects.${i}.duration`} tooltip="Project duration" />
                    </div>
                    <div className="col-span-3">
                        <EditableField as="h3" className="font-bold" value={proj.technologies.join(', ')} onSave={onDataChange} path={`projects.${i}.technologies`} tooltip="Comma-separated list of technologies used" />
                        <p className="text-sm text-cyan-600"><EditableField value={proj.link} onSave={onDataChange} path={`projects.${i}.link`} tooltip="Project link (GitHub, live demo, etc.)" /></p>
                        <ul className="list-disc pl-5 mt-1 text-sm space-y-1">
                            {proj.description.map((d, j) => <li key={j}><EditableField value={d} onSave={onDataChange} path={`projects.${i}.description.${j}`} tooltip="Describe your contribution to the project" /></li>)}
                        </ul>
                    </div>
                </div>
            ))}
        </section>

        <section>
            <Header>EDUCATION</Header>
            {data.educations.map((edu, i) => (
                <div key={i} className="flex justify-between items-baseline text-sm">
                    <p><EditableField as="span" className="font-bold" value={edu.institution} onSave={onDataChange} path={`educations.${i}.institution`} tooltip="Name of the institution" />, <EditableField as="span" value={edu.degree} onSave={onDataChange} path={`educations.${i}.degree`} tooltip="Your degree or field of study" /></p>
                    <EditableField as="p" value={edu.duration} onSave={onDataChange} path={`educations.${i}.duration`} tooltip="Dates of attendance" />
                </div>
            ))}
        </section>
    </div>
)};

export const AcademicTemplate: React.FC<TemplateProps> = ({ data, onDataChange, theme }) => {
    // FIX: Changed Header component from a function declaration to a const to avoid potential compiler issues with components defined inside other components.
    // FIX: Made children prop optional to prevent type errors.
    const Header = ({ children }: { children?: React.ReactNode }) => {
        return <h2 className={`font-bold border-b pb-1 mb-2 ${theme.primary}`}>{children}</h2>;
    };
    return (
    <div className={`w-full p-10 font-serif ${theme.background} ${theme.text}`}>
        <header className="text-center mb-6">
            <EditableField as="h1" className="text-3xl font-bold" value={data.personalDetails.name} onSave={onDataChange} path="personalDetails.name" tooltip="Your full name" />
            <p className="text-sm mt-1">
                <EditableField value={data.personalDetails.location} onSave={onDataChange} path="personalDetails.location" tooltip="Your city and state" /> | <EditableField value={data.personalDetails.phone} onSave={onDataChange} path="personalDetails.phone" tooltip="Your phone number" /> | <EditableField value={data.personalDetails.email} onSave={onDataChange} path="personalDetails.email" tooltip="Your email address" /> | <EditableField value={data.personalDetails.link} onSave={onDataChange} path="personalDetails.link" tooltip="Link to your LinkedIn, portfolio, or research profile" />
            </p>
        </header>

        <section className="mb-6">
            <Header>RESEARCH INTERESTS</Header>
            <EditableField as="p" className="text-sm" value={data.summary} onSave={onDataChange} path="summary" tooltip="Describe your research interests" />
        </section>

        <section className="mb-6">
            <Header>EDUCATION</Header>
            {data.educations.map((edu, i) => (
                <div key={i} className="flex justify-between items-baseline mb-1">
                    <p className="text-sm"><EditableField as="span" className="font-bold" value={edu.institution} onSave={onDataChange} path={`educations.${i}.institution`} tooltip="Name of the institution" />, <EditableField as="span" value={edu.degree} onSave={onDataChange} path={`educations.${i}.degree`} tooltip="Your degree or field of study" /></p>
                    <EditableField as="p" className="text-sm" value={edu.duration} onSave={onDataChange} path={`educations.${i}.duration`} tooltip="Dates of attendance" />
                </div>
            ))}
        </section>
        
        <section className="mb-6">
            <Header>RESEARCH & TEACHING EXPERIENCE</Header>
            {data.experiences.map((exp, i) => (
                <div key={i} className="mb-4">
                    <div className="flex justify-between items-baseline">
                        <h3 className="text-sm font-bold"><EditableField value={exp.role} onSave={onDataChange} path={`experiences.${i}.role`} tooltip="Your role (e.g., Research Assistant, Teaching Fellow)" /></h3>
                        <EditableField as="p" className="text-sm" value={exp.duration} onSave={onDataChange} path={`experiences.${i}.duration`} tooltip="Dates of employment" />
                    </div>
                    <EditableField as="p" className="text-sm italic mb-1" value={exp.company} onSave={onDataChange} path={`experiences.${i}.company`} tooltip="Institution or Lab name" />
                    <ul className="list-disc pl-6 mt-1 text-sm space-y-1">
                        {exp.description.map((d, j) => <li key={j}><EditableField value={d} onSave={onDataChange} path={`experiences.${i}.description.${j}`} tooltip="Describe your responsibilities and achievements" /></li>)}
                    </ul>
                </div>
            ))}
        </section>

        <section className="mb-6">
            <Header>PUBLICATIONS & PROJECTS</Header>
            {data.projects.map((proj, i) => (
                <div key={i} className="mb-4">
                    <div className="flex justify-between items-baseline">
                        <h3 className="text-sm font-bold"><EditableField value={proj.name} onSave={onDataChange} path={`projects.${i}.name`} tooltip="Publication or Project Title" /></h3>
                        <EditableField as="p" className="text-sm" value={proj.duration} onSave={onDataChange} path={`projects.${i}.duration`} tooltip="Date of publication or project completion" />
                    </div>
                    <EditableField as="p" className="text-sm italic" value={proj.technologies.join(', ')} onSave={onDataChange} path={`projects.${i}.technologies`} tooltip="Co-authors, conference, or technologies used" />
                    <p className="text-sm text-cyan-700 hover:underline mb-1"><EditableField value={proj.link} onSave={onDataChange} path={`projects.${i}.link`} tooltip="Project link (DOI, GitHub, etc.)" /></p>
                    <ul className="list-disc pl-6 mt-1 text-sm space-y-1">
                        {proj.description.map((d, j) => <li key={j}><EditableField value={d} onSave={onDataChange} path={`projects.${i}.description.${j}`} tooltip="Brief abstract or description" /></li>)}
                    </ul>
                </div>
            ))}
        </section>
        
        <section>
            <Header>TECHNICAL SKILLS</Header>
            <EditableField as="p" className="text-sm" value={data.skills.join(', ')} onSave={onDataChange} path="skills" tooltip="Comma-separated list of your technical skills" />
        </section>
    </div>
)};