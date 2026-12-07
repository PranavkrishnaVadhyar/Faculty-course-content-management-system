# Faculty Curriculum Portal

A personal academic resource portal for **B Pranavkrishna Vadhyar**. Students browse learning materials by academic year, branch, semester, subject and module. The site also shows the faculty profile and training experience.

> This is a personal portal, not an official VJCET website. The subjects and materials included are **demonstrations**, not official course allocations or university syllabuses.

## 1. Technology stack

HTML5, CSS3 and vanilla JavaScript. Content lives in local JSON files. There is no framework, build step, database, login or external service, so any static host works.

## 2. Folder structure

```text
pranav-academic-portal/
├── index.html  subjects.html  subject.html  archive.html  profile.html
├── css/style.css
├── js/config.js        <- faculty details and settings (edit this)
├── js/app.js           <- application logic (no need to edit)
├── assets/profile.jpg  assets/college-logo.png   <- placeholders
├── materials/
│   ├── academic-index.json      <- list of all subjects
│   ├── 2026-2027/CSE/S5/artificial-intelligence/
│   ├── 2026-2027/CSE/S5/database-management-systems/
│   ├── 2026-2027/CSE/S7/generative-ai/
│   ├── 2026-2027/ECE/S3/python-programming/
│   └── 2025-2026/CSE/S6/software-engineering/
└── README.md
```

Every subject folder has the same layout:

```text
subject-folder/
├── subject.json   materials.json
├── syllabus/
├── modules/module-01 ... module-05/
├── assignments/  lab-materials/  sample-programs/
├── question-papers/internal-examinations/  question-papers/previous-university-papers/
├── references/  additional-resources/
```

## 3. Run the site

Browsers block JSON loading from `file://`, so **do not double-click index.html**. Use one of these:

- **VS Code:** install the *Live Server* extension, right-click `index.html`, choose *Open with Live Server*.
- **Python:** open a terminal in the project folder and run `python -m http.server 8000`, then visit http://localhost:8000.

## 4. Change faculty details

Open `js/config.js`. Edit the name, designation, biography, education, expertise, research interests, training, contact details and `currentAcademicYear`. Any field left as `""` or `[]` is hidden. To show your email and LinkedIn, fill in `contact.email` and `contact.linkedin`.

## 5. Replace the photo and logo

Put your photograph at `assets/profile.jpg` and the authentic college logo at `assets/college-logo.png` (same names), or change the paths in `js/config.js`. Use only a logo you have permission to use.

## 6. Add a new academic year, branch or semester

These are not configured separately. They appear automatically once a subject uses them. For example, a subject with `"academicYear": "2027-2028"` creates that year in the filters. When you change `currentAcademicYear` in `config.js`, older years move to the Archive.

## 7. Add a new subject

1. Create the folder, e.g. `materials/2026-2027/EEE/S4/circuits/`, with the standard subfolders above.
2. Create `subject.json` and `materials.json` inside it (see sections 8 and 10).
3. Add an entry to `materials/academic-index.json`:

```json
{
  "id": "2026-2027-eee-s4-circuits",
  "academicYear": "2026-2027",
  "branch": "EEE",
  "semester": "S4",
  "subjectName": "Circuits",
  "subjectCode": "CIR-DEMO",
  "path": "materials/2026-2027/EEE/S4/circuits/"
}
```

The `id` may contain only letters, numbers, hyphens and underscores, and must be unique. The `path` must start with `materials/` and end with `/`. No HTML or JavaScript change is needed.

## 8. Subject metadata (`subject.json`)

```json
{
  "subjectName": "Circuits",
  "subjectCode": "CIR-DEMO",
  "academicYear": "2026-2027",
  "branch": "EEE",
  "semester": "S4",
  "description": "One or two sentences about the subject.",
  "modules": [
    { "id": "module-01", "name": "Basic Circuit Laws" },
    { "id": "module-02", "name": "Network Theorems" }
  ]
}
```

## 9. Add a module

Add an object to `modules` in `subject.json` (any number of modules is fine), create the folder `modules/module-06/`, and set `"module": "module-06"` on the materials that belong to it.

## 10. Add learning materials (`materials.json`)

1. Place the file in the right folder, e.g. `modules/module-02/search-notes.pdf`.
2. Add an entry to that subject's `materials.json`:

```json
{
  "title": "Search Notes",
  "category": "modules",
  "module": "module-02",
  "type": "Lecture Notes",
  "file": "modules/module-02/search-notes.pdf",
  "description": "Short optional description."
}
```

- `file` is relative to the subject folder. No `..`, no leading `/`, no web addresses.
- `module` is only for module materials. Others use `category` alone.
- `category` values: `syllabus`, `modules`, `presentations`, `assignments`, `lab-materials`, `sample-programs`, `internal-examinations`, `previous-university-papers`, `references`, `additional-resources`.
- `type` is a free label such as "Lecture Notes", "Presentation" or "Lab Manual".
- Previews work for PDF, JPG/PNG/WebP, TXT, CSV, Markdown and source code (Python, C, C++, Java, JavaScript, SQL). Other formats (DOC/DOCX, PPT/PPTX, Excel, ZIP) offer download only. Files are never executed.

## 11. Remove or rename materials

- **Remove:** delete the file and its entry in `materials.json`.
- **Rename:** rename the file, then update `"file"` in its entry.
- **Move a subject:** move the folder and update `path` (and year, branch, semester) in `academic-index.json` and `subject.json`.

## 12. Troubleshooting

| Problem | Fix |
| --- | --- |
| "Could not load content" | Serve over HTTP (section 3), not `file://`. |
| A subject is missing | Check its entry in `academic-index.json`: valid JSON (commas, quotes) and a correct `path`. |
| A subject shows no materials | Check `materials.json` is valid JSON and the `file` paths exist. Paths are case-sensitive on many servers. |
| A material is missing | Its `file` path may contain `..`, a leading `/` or a URL scheme, which are rejected. |
| A module shows "No materials yet" | The material's `module` must match the module `id` in `subject.json`. |
| Changes do not appear | Hard-refresh the page (Ctrl+Shift+R). |
| Photo or logo not showing | Check the file name and extension match `config.js`. |

Tip: paste any JSON file into a validator such as the one built into VS Code (it underlines errors) before publishing.

## Privacy and safety

Publish only teaching material that is suitable for public distribution. Do not add confidential documents or student personal data. All text read from the JSON files is displayed as plain text, and HTML or JavaScript files are never rendered or run.
