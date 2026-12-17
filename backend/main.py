import os
import uuid
from pathlib import Path

from fastapi import UploadFile, File, Form
from models import Scan as ScanModel
from schemas import ScanResponse
from fastapi.responses import FileResponse


from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List

from database import SessionLocal
from models import User as UserModel
from models import Patient as PatientModel

from schemas import (
    UserRegister,
    UserLogin,
    UserResponse,
    PatientCreate,
    PatientUpdate,
    PatientResponse
)

from security import hash_password, verify_password
from auth import create_access_token, get_current_user


# ==========================================
# MEDISCAN AI - FASTAPI APPLICATION
# ==========================================

app = FastAPI(
    title="MediScan AI Backend",
    description="AI Powered Medical Analysis System",
    version="1.0.0"
)


# ==========================================
# CORS CONFIGURATION
# ==========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================================
# DATABASE CONNECTION
# ==========================================

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ==========================================
# HOME & HEALTH APIs
# ==========================================

@app.get("/")
def home():
    return {
        "message": "Welcome to MediScan AI Backend!",
        "status": "Running Successfully"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}


# ==========================================
# USER REGISTRATION
# ==========================================

@app.post("/register", response_model=UserResponse)
def register_user(
    user: UserRegister,
    db: Session = Depends(get_db)
):

    existing_user = db.query(UserModel).filter(
        UserModel.email == user.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    new_user = UserModel(
        full_name=user.full_name,
        email=user.email,
        hashed_password=hash_password(user.password),
        role="user"
    )

    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Registration failed"
        )

    return new_user


# ==========================================
# USER LOGIN
# ==========================================

@app.post("/login")
def login_user(
    user: UserLogin,
    db: Session = Depends(get_db)
):

    existing_user = db.query(UserModel).filter(
        UserModel.email == user.email
    ).first()

    if not existing_user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not verify_password(
        user.password,
        existing_user.hashed_password
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    access_token = create_access_token({
        "sub": existing_user.email
    })

    return {
        "message": "Login successful",
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": existing_user.id,
            "full_name": existing_user.full_name,
            "email": existing_user.email,
            "role": existing_user.role
        }
    }


# ==========================================
# USER PROFILE
# ==========================================

@app.get("/profile")
def get_profile(
    current_user_email: str = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    user = db.query(UserModel).filter(
        UserModel.email == current_user_email
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    return {
        "id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "role": user.role
    }


# ==========================================
# PATIENT MANAGEMENT
# ==========================================

# 1. ADD PATIENT

@app.post("/patients", response_model=PatientResponse)
def add_patient(
    patient: PatientCreate,
    db: Session = Depends(get_db)
):

    new_patient = PatientModel(
        name=patient.name,
        age=patient.age,
        gender=patient.gender,
        phone=patient.phone
    )

    try:
        db.add(new_patient)
        db.commit()
        db.refresh(new_patient)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not add patient"
        )

    return new_patient


# 2. GET ALL PATIENTS

@app.get("/patients", response_model=List[PatientResponse])
def get_patients(
    db: Session = Depends(get_db)
):

    return db.query(PatientModel).order_by(
        PatientModel.id.desc()
    ).all()


# 3. SEARCH PATIENT BY NAME

@app.get("/patients/search", response_model=List[PatientResponse])
def search_patients(
    keyword: str,
    db: Session = Depends(get_db)
):

    if not keyword.strip():
        raise HTTPException(
            status_code=400,
            detail="Search keyword cannot be empty"
        )

    return db.query(PatientModel).filter(
        PatientModel.name.ilike(f"%{keyword.strip()}%")
    ).all()


# 4. GET SINGLE PATIENT

@app.get("/patients/{patient_id}", response_model=PatientResponse)
def get_patient(
    patient_id: int,
    db: Session = Depends(get_db)
):

    patient = db.query(PatientModel).filter(
        PatientModel.id == patient_id
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient not found"
        )

    return patient


# 5. UPDATE PATIENT

@app.put("/patients/{patient_id}", response_model=PatientResponse)
def update_patient(
    patient_id: int,
    patient_data: PatientUpdate,
    db: Session = Depends(get_db)
):

    patient = db.query(PatientModel).filter(
        PatientModel.id == patient_id
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient not found"
        )

    patient.name = patient_data.name
    patient.age = patient_data.age
    patient.gender = patient_data.gender
    patient.phone = patient_data.phone

    try:
        db.commit()
        db.refresh(patient)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not update patient"
        )

    return patient


# 6. DELETE PATIENT

@app.delete("/patients/{patient_id}")
def delete_patient(
    patient_id: int,
    db: Session = Depends(get_db)
):

    patient = db.query(PatientModel).filter(
        PatientModel.id == patient_id
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient not found"
        )

    try:
        db.delete(patient)
        db.commit()
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not delete patient"
        )

    return {
        "message": "Patient deleted successfully",
        "patient_id": patient_id
    }

# ==========================================
# MEDICAL SCAN MANAGEMENT
# ==========================================

UPLOAD_DIR = Path(__file__).resolve().parent / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


# 1. UPLOAD MRI SCAN

@app.post("/scans/upload", response_model=ScanResponse)
async def upload_scan(
    patient_id: int = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):

    patient = db.query(PatientModel).filter(
        PatientModel.id == patient_id
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient not found"
        )

    allowed_extensions = {".jpg", ".jpeg", ".png"}
    extension = Path(file.filename or "").suffix.lower()

    if extension not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, JPEG and PNG files are allowed"
        )

    file_content = await file.read()

    if not file_content:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty"
        )

    if len(file_content) > 20 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="File size must be below 20 MB"
        )

    saved_filename = f"{uuid.uuid4().hex}{extension}"
    saved_path = UPLOAD_DIR / saved_filename

    try:
        with open(saved_path, "wb") as buffer:
            buffer.write(file_content)

        new_scan = ScanModel(
            patient_id=patient_id,
            file_name=file.filename,
            file_path=str(saved_path),
            modality="MRI",
            status="Uploaded"
        )

        db.add(new_scan)
        db.commit()
        db.refresh(new_scan)

        return new_scan

    except Exception:
        db.rollback()

        if saved_path.exists():
            saved_path.unlink()

        raise HTTPException(
            status_code=500,
            detail="Scan upload failed"
        )

    finally:
        await file.close()


# 2. GET ALL SCANS

@app.get("/scans", response_model=List[ScanResponse])
def get_all_scans(
    db: Session = Depends(get_db)
):

    return db.query(ScanModel).order_by(
        ScanModel.id.desc()
    ).all()


# 3. GET SINGLE SCAN

@app.get("/scans/{scan_id}", response_model=ScanResponse)
def get_scan(
    scan_id: int,
    db: Session = Depends(get_db)
):

    scan = db.query(ScanModel).filter(
        ScanModel.id == scan_id
    ).first()

    if not scan:
        raise HTTPException(
            status_code=404,
            detail="Scan not found"
        )

    return scan


# 4. GET PATIENT SCAN HISTORY

@app.get(
    "/patients/{patient_id}/scans",
    response_model=List[ScanResponse]
)
def get_patient_scans(
    patient_id: int,
    db: Session = Depends(get_db)
):

    patient = db.query(PatientModel).filter(
        PatientModel.id == patient_id
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient not found"
        )

    return db.query(ScanModel).filter(
        ScanModel.patient_id == patient_id
    ).order_by(ScanModel.id.desc()).all()


# 5. DELETE SCAN

@app.delete("/scans/{scan_id}")
def delete_scan(
    scan_id: int,
    db: Session = Depends(get_db)
):

    scan = db.query(ScanModel).filter(
        ScanModel.id == scan_id
    ).first()

    if not scan:
        raise HTTPException(
            status_code=404,
            detail="Scan not found"
        )

    try:
        file_path = Path(scan.file_path)

        db.delete(scan)
        db.commit()

        if file_path.exists():
            file_path.unlink()

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not delete scan"
        )

    return {
        "message": "Scan deleted successfully",
        "scan_id": scan_id
    }

# ==========================================
# SCAN IMAGE PREVIEW
# ==========================================

@app.get("/scans/{scan_id}/image")
def preview_scan_image(
    scan_id: int,
    db: Session = Depends(get_db)
):
    scan = db.query(ScanModel).filter(
        ScanModel.id == scan_id
    ).first()

    if not scan:
        raise HTTPException(
            status_code=404,
            detail="Scan not found"
        )

    file_path = Path(scan.file_path)

    if not file_path.exists():
        raise HTTPException(
            status_code=404,
            detail="Image file not found"
        )

    return FileResponse(
        path=str(file_path),
        filename=scan.file_name
    )
