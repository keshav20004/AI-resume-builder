# AI Resume Architect

An intelligent, Gemini-powered resume builder that parses, tailors, and optimizes your resume for any job description in seconds. Think of it as your AI co-pilot for landing the job you actually want.

---

## ✨ Features

- **📄 AI-Powered Parsing**
  - Upload an existing resume (PDF or TXT)
  - Gemini extracts structured text
  - OCR included for scanned/image PDFs

- **🎯 Intelligent Tailoring**
  - Paste a job description
  - Resume summary and experience bullets are rewritten to match role requirements + keyword alignment

- **🚀 ATS Optimization**
  - Ensures resumes pass Applicant Tracking Systems
  - Inserts relevant terminology + skill matches without keyword spam

- **🧠 Advanced AI Mode**
  - Optional switch to `gemini-2.5-pro` for richer, more nuanced writing

- **🎨 Professional Templates (7)**
  - Modern  
  - Creative  
  - Classic  
  - Minimalist  
  - Executive  
  - Technical  
  - Academic

- **🎨 Custom Color Themes**
  - Personalize look and tone without reformatting hell

- **✍️ Live Editing**
  - Edit content directly in the rendered preview

- **📥 Instant Download**
  - Export as PDF (beautiful)
  - Export as TXT (ATS-friendly)

- **🤖 Built-in Resume Assistant**
  - Gemini-powered chatbot for resume + career guidance

---

## 🛠 Tech Stack

| Layer        | Technology                                 |
|-------------|---------------------------------------------|
| Frontend     | React, TypeScript                           |
| AI Engine    | Google Gemini API (`@google/genai`)         |
| Models Used  | `gemini-2.5-flash` (default), `gemini-2.5-pro` (advanced) |
| Styling      | Tailwind CSS                                |
| PDF Parsing  | `pdf.js`                                    |
| PDF Output   | `jsPDF`                                     |

---

## ⚙️ How It Works

1. **Upload & Parse**
   - `pdf.js` extracts text
   - If content is image-like → page is rendered → sent to Gemini for OCR via `gemini-2.5-flash`.

2. **Structured Resume Model**
   - The extracted resume text is sent to Gemini with a **strict `responseSchema`**.
   - Result: clean JSON representation of the entire resume (experience, skills, education, etc.)

3. **Tailoring to Job Description**
   - Resume JSON + pasted job description → passed to Gemini again.
   - Gemini rewrites:
     - Summary
     - Experience bullet points
     - Skill emphasis
   - Maintains structure + factual content.

4. **Render & Live Edit**
   - JSON → React templates
   - Editable fields using `contentEditable`

5. **Export**
   - `jsPDF` regenerates the resume layout in PDF format
   - Ensures layout accuracy across templates and color styles

---

## 🚀 Getting Started

### 1. Clone the Repo
```bash
git clone https://github.com/your-username/ai-resume-architect.git
cd ai-resume-architect
npm install
3. Add Environment Variables
Get your Gemini API key from Google AI Studio.
Create .env in project root:
API_KEY=YOUR_GEMINI_API_KEY_HERE
Note: If you're using Vite or CRA, prefix with:
VITE_API_KEY= or REACT_APP_API_KEY=
4. Run Development Server
npm run dev
Open:
http://localhost:5173
(or whatever port your terminal prints)
✅ Status
Working and deployable. Extensible for cover letters next.
📜 License
MIT. Do whatever, just don’t claim you wrote it alone.

---

If you want, I can also:
- Add screenshots section
- Add demo GIF section
- Write README badges (stars, license, tech stack badges)
- Write a tagline that sounds *dangerously employable*
