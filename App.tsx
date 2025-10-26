import React, { useState } from 'react';
import { ResumeData } from './types';
import { parseResumeText, extractTextFromImage } from './services/geminiService';
import ResumeEditor from './components/ResumeEditor';
import { BrainCircuitIcon, UploadCloudIcon, AlertCircleIcon, FilePlus2Icon, TargetIcon, Wand2Icon, LayoutTemplateIcon, DownloadIcon } from './components/icons';
import Chatbot from './components/Chatbot';

type AppState = 'start' | 'editing';

const features = [
  {
    icon: <TargetIcon className="h-8 w-8 text-cyan-400" />,
    title: 'AI-Powered Tailoring',
    description: 'Instantly rewrite your resume to match the specific keywords and requirements of any job description.',
  },
  {
    icon: <Wand2Icon className="h-8 w-8 text-indigo-400" />,
    title: 'ATS Optimization',
    description: 'Boost your chances of passing through Applicant Tracking Systems with keyword optimization and formatting checks.',
  },
  {
    icon: <LayoutTemplateIcon className="h-8 w-8 text-emerald-400" />,
    title: 'Professional Templates',
    description: 'Choose from a variety of modern, professional templates and color schemes to make a lasting impression.',
  },
  {
    icon: <DownloadIcon className="h-8 w-8 text-amber-400" />,
    title: 'Instant Download',
    description: 'Export your tailored resume as a professional PDF or an ATS-friendly TXT file in a single click.',
  },
];


const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('start');
  const [resumeData, setResumeData] = useState<ResumeData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    setError(null);

    try {
        let resumeText = '';
        if (file.type === 'application/pdf') {
            const pdfjsLib = await import('https://aistudiocdn.com/pdfjs-dist@4.4.168/build/pdf.mjs');
    
            if (!pdfjsLib || !pdfjsLib.getDocument) {
                throw new Error("PDF processing library failed to load.");
            }

            const arrayBuffer = await file.arrayBuffer();
            pdfjsLib.GlobalWorkerOptions.workerSrc = `https://aistudiocdn.com/pdfjs-dist@4.4.168/build/pdf.worker.min.mjs`;
            const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
            
            const MIN_TEXT_LENGTH_PER_PAGE = 50;

            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const textContent = await page.getTextContent();
                let pageText = textContent.items.map((item: any) => item.str).join(' ');

                if (pageText.trim().length < MIN_TEXT_LENGTH_PER_PAGE) {
                    try {
                        console.log(`Page ${i} appears to be image-based, attempting OCR.`);
                        const viewport = page.getViewport({ scale: 2.0 });
                        const canvas = document.createElement('canvas');
                        const context = canvas.getContext('2d');
                        canvas.height = viewport.height;
                        canvas.width = viewport.width;

                        if (context) {
                            await page.render({ canvasContext: context, viewport: viewport }).promise;
                            const imageDataUrl = canvas.toDataURL('image/jpeg');
                            const base64ImageData = imageDataUrl.split(',')[1];
                            const ocrText = await extractTextFromImage(base64ImageData);
                            pageText = ocrText;
                        }
                    } catch (ocrError) {
                        console.error(`OCR attempt failed for page ${i}:`, ocrError);
                    }
                }
                resumeText += pageText + '\n';
            }
        } else {
            resumeText = await file.text();
        }

        if (resumeText.trim() === '') {
            throw new Error("Could not extract any text from the uploaded file. Please try a different file.");
        }

        const parsedData = await parseResumeText(resumeText);
        setResumeData(parsedData);
        setAppState('editing');
    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
        setError(`Failed to process file: ${errorMessage}`);
        console.error(err);
    } finally {
        setIsLoading(false);
    }
  };

  const handleCreateFromScratch = () => {
    setResumeData({
      personalDetails: { name: 'Your Name', email: 'your.email@example.com', phone: '123-456-7890', location: 'City, State', link: 'linkedin.com/in/yourprofile' },
      summary: 'A brief professional summary about yourself, highlighting your key skills and experience.',
      experiences: [{ company: 'Company Name', role: 'Your Role', duration: 'Month Year - Present', description: ['- Led a project that resulted in a 20% increase in efficiency.', '- Collaborated with cross-functional teams to deliver product features.'] }],
      projects: [{ name: 'Project Title', duration: 'Jan 2023 - Mar 2023', technologies: ['React', 'Node.js', 'Firebase'], description: ['- Developed a key feature that improved user engagement by 15%.', '- Built and deployed a scalable backend service.'], link: 'github.com/your/project' }],
      educations: [{ institution: 'University Name', degree: 'Your Degree', duration: 'Month Year - Month Year' }],
      skills: ['React', 'TypeScript', 'Node.js', 'Project Management', 'Agile Methodologies'],
    });
    setAppState('editing');
  };

  const resetApp = () => {
    setAppState('start');
    setResumeData(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#0A0E1A] font-sans text-gray-200">
      <header className="bg-transparent backdrop-blur-lg border-b border-white/10 p-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-3">
            <BrainCircuitIcon className="h-8 w-8 text-cyan-400" />
            <h1 className="text-xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent tracking-tight">AI Resume Architect</h1>
        </div>
        {appState === 'editing' && (
            <button
                onClick={resetApp}
                className="px-4 py-2 text-sm font-semibold text-white bg-gray-700/50 hover:bg-gray-700 rounded-lg transition-colors border border-gray-600"
            >
                Start Over
            </button>
        )}
      </header>
        
      <main className="p-4 md:p-8 relative">
        <div className={`transition-opacity duration-700 ${appState === 'start' ? 'opacity-100' : 'opacity-0 absolute top-0 left-0 w-full pointer-events-none'}`}>
            {/* --- NEW LANDING PAGE START --- */}
            <div className="max-w-7xl mx-auto">
                <div className="text-center py-16 md:py-24">
                    <h2 className="text-4xl md:text-6xl font-extrabold bg-gradient-to-br from-white via-cyan-200 to-cyan-500 bg-clip-text text-transparent mb-4 tracking-tighter">
                        Craft the Perfect Resume, Instantly.
                    </h2>
                    <p className="text-lg text-gray-400 mb-12 max-w-3xl mx-auto">
                        Your AI co-pilot for job applications. Upload your resume and paste a job description. Our AI will handle the rest, optimizing every word to get you hired.
                    </p>

                    {isLoading ? (
                    <div className="flex flex-col items-center justify-center space-y-4 h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
                        <p className="text-gray-300 text-lg">Analyzing your resume...</p>
                    </div>
                    ) : (
                    <>
                        {error && (
                            <div className="max-w-2xl mx-auto bg-red-900/30 border border-red-700 text-red-300 px-4 py-3 rounded-lg mb-8 flex items-start gap-3">
                                <AlertCircleIcon className="h-5 w-5 mt-0.5 flex-shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        <div className="max-w-2xl mx-auto group relative">
                             <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-2xl blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200 animate-tilt"></div>
                            <label htmlFor="resume-upload" className="relative bg-gray-900/80 backdrop-blur-sm border border-white/10 rounded-2xl p-8 cursor-pointer transition-all duration-300 flex flex-col items-center justify-center h-full">
                                <UploadCloudIcon className="h-16 w-16 text-gray-500 mb-4 group-hover:text-cyan-400 transition-colors" />
                                <span className="text-xl font-semibold text-white">Upload Your Resume</span>
                                <span className="text-gray-400 mt-1 text-sm">Drag & drop or click to select a PDF or TXT file</span>
                                <input id="resume-upload" type="file" className="hidden" onChange={handleFileChange} accept=".txt,.pdf" />
                            </label>
                        </div>
                        <button onClick={handleCreateFromScratch} className="mt-6 text-sm text-cyan-400 hover:text-cyan-300 hover:underline transition-colors">
                            Or create one from scratch
                        </button>
                    </>
                    )}
                </div>

                <div className="py-16 md:py-24 border-t border-white/10">
                    <div className="text-center mb-12">
                        <h3 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">Why Use AI Resume Architect?</h3>
                        <p className="text-gray-400 mt-2 max-w-2xl mx-auto">Go beyond templates. Get an intelligent assistant that helps you stand out.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {features.map((feature, index) => (
                            <div key={index} className="bg-slate-800/40 p-6 rounded-xl border border-white/10 transform transition-transform hover:-translate-y-1">
                                <div className="mb-4">{feature.icon}</div>
                                <h4 className="font-bold text-lg text-white mb-2">{feature.title}</h4>
                                <p className="text-gray-400 text-sm">{feature.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            {/* --- NEW LANDING PAGE END --- */}
        </div>

        <div className={`transition-opacity duration-700 ${appState === 'editing' ? 'opacity-100' : 'opacity-0 hidden'}`}>
            {resumeData && (
                <ResumeEditor initialResumeData={resumeData} />
            )}
        </div>
      </main>
      <Chatbot />
    </div>
  );
};

export default App;
