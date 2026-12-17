# MediScan AI

MediScan AI is an academic **medical imaging decision-support** web application (IDP 2 Project). It provides a Next.js frontend for managing patients, uploading medical scans, viewing AI analysis modules, and browsing reports, backed by a FastAPI + PostgreSQL API for users, patients, and scan uploads.

> **Disclaimer:** MediScan AI is not a medical device and must not be used for real clinical diagnosis. AI analysis is currently a **demo/simulation** — no trained model is connected yet. All results must be reviewed by a qualified healthcare professional.

---

## Features

| Area | Status | Notes |
| --- | --- | --- |
| Dashboard | UI only | Static sample statistics, charts, and recent scans |
| Authentication (Login / Register) | Working | FastAPI JWT-based register/login; token saved in `sessionStorage` |
| Patient Management | Working | Full CRUD against FastAPI + PostgreSQL |
| Medical Scans | Working | Upload MRI images (JPG/PNG, ≤ 20 MB), list, search, delete, preview endpoint |
| AI Analysis | Demo only | Upload UI with drag & drop; clicking "Run AI Analysis" only shows a demo alert |
| Reports | Demo only | Static sample report list and downloadable plain-text demo file |
| Settings | UI only | Local component state; "Save" does not persist |
| Help & Support | UI only | FAQ/guides; support ticket form does not submit anywhere |

### Planned AI modules
- **Brain MRI** — Glioma, Meningioma, Pituitary Tumor, No Tumor (marked "LIVE" in UI, model not yet integrated)
- **CT Scan** — Lung Cancer, Pneumonia, Pulmonary Nodules, Brain Hemorrhage, Brain Stroke
- **Chest X-Ray** — Pneumonia, Tuberculosis, Lung Opacity, Cardiomegaly, Normal Chest
- **Blood Test** — CBC, Glucose, Lipid Profile, Kidney/Liver Function, Thyroid
- **Eye Disease** — Glaucoma, Diabetic Retinopathy, Cataract, Macular Degeneration, Normal Eye

---

## Tech Stack

**Frontend**
- Next.js `16.4.6` (App Router, Turbopack)
- React `19.3.0`
- TypeScript `^5`
- Tailwind CSS `4.3.3` (via `@tailwindcss/turbopack`)

**Backend**
- FastAPI
- SQLAlchemy 2.x + PostgreSQL (`psycopg` 3)
- Pydantic v2 + `email-validator`
- `PyJWT` for access tokens
- `pwdlib` for password hashing
- `python-multipart` for file uploads

---

## Project Structure

```
mediscan-ai/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout (Geist fonts, metadata)
│   │   ├── page.tsx            # Dashboard
│   │   ├── globals.css         # Tailwind + animations/custom styles
│   │   ├── login/              # Login page
│   │   ├── register/           # Registration page
│   │   ├── patients/           # Patient CRUD UI
│   │   ├── scans/              # Scan upload / list / delete UI
│   │   ├── analysis/           # AI analysis demo UI
│   │   ├── reports/            # Reports demo UI
│   │   ├── settings/           # Settings UI (client-only)
│   │   └── help/               # Help & support page
│   └── lib/
│       └── api.ts              # API base URL (http://127.0.0.1:8000)
├── backend/
│   ├── main.py                 # FastAPI app + routes
│   ├── database.py             # SQLAlchemy engine/session
│   ├── models.py               # User, Patient, Scan models
│   ├── schemas.py              # Pydantic schemas
│   ├── auth.py                 # JWT creation/verification
│   ├── security.py             # Password hashing
│   ├── uploads/                # Uploaded scan images (local storage)
│   ├── venv/                   # Local Python virtualenv (not committed ideally)
│   ├── main_backup.txt         # Old backup file
│   └── models_backup.txt       # Old backup file
├── public/                     # Static assets
├── package.json
├── next.config.ts              # cacheComponents, partialPrefetching, Tailwind loader
├── tsconfig.json
└── eslint.config.mjs
```

---

## Prerequisites

- Node.js 20+ and npm
- Python 3.11+ (project venv appears to use Python 3.14)
- PostgreSQL running locally with a database named `mediscan_ai`

---

## Getting Started

### 1. Backend (FastAPI)

From the `backend` directory:

```powershell
cd backend
.\venv\Scripts\Activate.ps1      # or create one: python -m venv venv
pip install fastapi "uvicorn[standard]" sqlalchemy "psycopg[binary]" pydantic[email] PyJWT pwdlib python-multipart
uvicorn main:app --reload --port 8000
```

Key backend notes:
- The API runs at `http://127.0.0.1:8000` (Swagger docs at `/docs`).
- Database URL is currently **hardcoded** in `backend/database.py` and points to a local PostgreSQL instance. Update it for your machine (ideally via an environment variable).
- Tables are **not auto-created** on startup. Create `users`, `patients`, and `scans` tables in PostgreSQL beforehand (or add `Base.metadata.create_all(bind=engine)` in `main.py`).
- Uploaded images are stored on disk in `backend/uploads/`.
- CORS currently allows only `http://localhost:3000`.

### 2. Frontend (Next.js)

From the project root:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Make sure the FastAPI backend is running on port `8000` for login, patients, and scans features to work.

### Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint (`eslint`) |

---

## API Endpoints

Base URL: `http://127.0.0.1:8000`

### Health
| Method | Path | Description |
| --- | --- | --- |
| GET | `/` | Welcome message / status |
| GET | `/health` | Health check |

### Users / Auth
| Method | Path | Description |
| --- | --- | --- |
| POST | `/register` | Register a user (`full_name`, `email`, `password`) |
| POST | `/login` | Login, returns JWT `access_token` and `user` |
| GET | `/profile` | Current user profile (requires Bearer token) |

### Patients
| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| POST | `/patients` | None | Create patient (`name`, `age`, `gender`, `phone`) |
| GET | `/patients` | None | List patients (newest first) |
| GET | `/patients/search?keyword=` | None | Search patients by name |
| GET | `/patients/{patient_id}` | None | Get one patient |
| PUT | `/patients/{patient_id}` | None | Update patient |
| DELETE | `/patients/{patient_id}` | None | Delete patient |

### Scans
| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| POST | `/scans/upload` | None | Multipart upload: `patient_id`, `file` (JPG/JPEG/PNG, ≤ 20 MB) |
| GET | `/scans` | None | List all scans |
| GET | `/scans/{scan_id}` | None | Get one scan |
| GET | `/scans/{scan_id}/image` | None | Download/preview scan image |
| GET | `/patients/{patient_id}/scans` | None | Scan history for a patient |
| DELETE | `/scans/{scan_id}` | None | Delete scan + image file |

---

## Configuration

- Frontend API URL: `src/lib/api.ts` (`API_BASE_URL`, currently `http://127.0.0.1:8000`).
- Backend database URL: `backend/database.py` (`DATABASE_URL`).
- JWT settings: `backend/auth.py` (`SECRET_KEY`, `ALGORITHM`, `ACCESS_TOKEN_EXPIRE_MINUTES = 60`).
- CORS: `backend/main.py` (`allow_origins=["http://localhost:3000"]`).

---

## Audit Notes / Known Issues

This is a working prototype with several security and consistency gaps to address before any real use:

### Security
1. **Plaintext database credentials committed** in `backend/database.py`. Move to an environment variable and rotate the password.
2. **Hardcoded JWT secret** (`"CHANGE_THIS_TO_A_LONG_RANDOM_SECRET_KEY"`) in `backend/auth.py`. Load from environment and use a strong random key.
3. **Patient and scan endpoints are unauthenticated.** Login issues a JWT, but the frontend never sends it and the CRUD/upload routes do not require `get_current_user`.
4. **No route protection** in the frontend — pages are accessible without logging in, and there is no logout flow.
5. Backend venv, `__pycache__`, uploaded scans, and backup files are staged/tracked in git; add them to `.gitignore`.

### Correctness / Functionality
6. **AI analysis is simulated** (`simulateAnalysis` just waits and alerts). Reports are static demo data; Dashboard/Settings/Help use hardcoded data.
7. **Patient form fields `condition` and `status` are not persisted** — the backend only stores `name`, `age`, `gender`, `phone`; `formatPatient` always sets status to `"Active"`, condition `"Brain MRI"`, and last visit `"Not available"`.
8. **No `requirements.txt`** for the backend; dependencies are only implied by the bundled venv.
9. **Database tables are not auto-created** — a fresh database will fail until tables exist.
10. **Forgot Password link** (`/forgot-password`) points to a route that does not exist.
11. **Help page states "No data is transmitted to any server"** and Dashboard claims "HIPAA Compliant", which is inaccurate given patient/scan data is stored in PostgreSQL and uploads are saved to disk.
12. Settings and Help ticket forms only update local state; nothing persists or is sent.
13. `src/lib/api.ts` is hardcoded to `127.0.0.1:8000`; use `NEXT_PUBLIC_API_URL` for deployment.

### Suggested next steps
- Move secrets/URLs to `.env`; add `.env.example`.
- Add `requirements.txt`, ignore `backend/venv`, `__pycache__`, `backend/uploads`, backups.
- Add auth dependencies to patient/scan routes and attach `Authorization: Bearer` in frontend requests.
- Add `Base.metadata.create_all(bind=engine)` or Alembic migrations.
- Integrate a real MRI classification model and report generation, or clearly label all demo UI as such.

---

## License

Academic project — no license specified. Contact the project team before reusing.
