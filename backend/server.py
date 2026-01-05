from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, UploadFile, File
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
from sklearn.ensemble import RandomForestClassifier
import numpy as np
import json

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
JWT_ALGORITHM = 'HS256'

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    name: str
    company: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: str
    company: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class AuditDocument(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    title: str
    sector: str
    status: str = "pending"
    risk_score: Optional[float] = None
    risk_level: Optional[str] = None
    trends: Optional[List[dict]] = None
    recommendations: Optional[List[str]] = None
    file_name: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    analyzed_at: Optional[datetime] = None

class AuditCreate(BaseModel):
    title: str
    sector: str
    file_name: Optional[str] = None

class QuoteRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    company: str
    sector: str
    service_type: str
    description: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class QuoteCreate(BaseModel):
    name: str
    email: EmailStr
    company: str
    sector: str
    service_type: str
    description: str

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, email: str) -> str:
    payload = {
        'user_id': user_id,
        'email': email,
        'exp': datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user = await db.users.find_one({"id": payload['user_id']}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="Usuario no encontrado")
        return User(**user)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expirado")
    except Exception:
        raise HTTPException(status_code=401, detail="Token inválido")

def analyze_with_ml(sector: str, data_points: List[float]) -> dict:
    """
    Simulación de análisis ML para predicción de riesgos y tendencias
    """
    risk_factors = np.array(data_points).reshape(1, -1)
    
    risk_score = float(np.mean(risk_factors) * 100)
    risk_score = min(max(risk_score, 0), 100)
    
    if risk_score < 30:
        risk_level = "Bajo"
        color = "green"
    elif risk_score < 70:
        risk_level = "Medio"
        color = "orange"
    else:
        risk_level = "Alto"
        color = "red"
    
    trends = [
        {"name": "Enero", "value": float(np.random.uniform(40, 60))},
        {"name": "Febrero", "value": float(np.random.uniform(45, 65))},
        {"name": "Marzo", "value": float(np.random.uniform(50, 70))},
        {"name": "Abril", "value": float(np.random.uniform(55, 75))},
        {"name": "Mayo", "value": float(np.random.uniform(60, 80))},
        {"name": "Junio", "value": float(risk_score)}
    ]
    
    recommendations_map = {
        "Finanzas": [
            "Implementar auditorías trimestrales de flujo de caja",
            "Establecer controles de aprobación multinivel para gastos",
            "Automatizar procesos de conciliación bancaria"
        ],
        "Operaciones": [
            "Digitalizar procedimientos operativos estándar",
            "Implementar dashboards de KPIs en tiempo real",
            "Establecer protocolos de control de calidad automatizados"
        ],
        "Tecnología": [
            "Realizar auditorías de seguridad informática mensuales",
            "Implementar sistema de respaldo automático de datos",
            "Establecer políticas de actualización de software"
        ],
        "Cumplimiento": [
            "Crear matriz de cumplimiento regulatorio automatizada",
            "Implementar sistema de alertas de cambios normativos",
            "Establecer programa de capacitación continua"
        ]
    }
    
    recommendations = recommendations_map.get(sector, [
        "Establecer controles internos robustos",
        "Implementar sistema de monitoreo continuo",
        "Desarrollar procedimientos documentados"
    ])
    
    return {
        "risk_score": risk_score,
        "risk_level": risk_level,
        "risk_color": color,
        "trends": trends,
        "recommendations": recommendations
    }

@api_router.get("/")
async def root():
    return {"message": "AuditPro ML API", "status": "online"}

@api_router.post("/auth/register")
async def register(user_data: UserRegister):
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="El email ya está registrado")
    
    user_dict = user_data.model_dump(exclude={'password'})
    user = User(**user_dict)
    
    doc = user.model_dump()
    doc['password'] = hash_password(user_data.password)
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.users.insert_one(doc)
    
    token = create_token(user.id, user.email)
    return {"token": token, "user": user}

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user_doc = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=401, detail="Credenciales inválidas")
    
    if not verify_password(credentials.password, user_doc['password']):
        raise HTTPException(status_code=401, detail="Credenciales inválidas")
    
    user_doc.pop('password', None)
    if isinstance(user_doc.get('created_at'), str):
        user_doc['created_at'] = datetime.fromisoformat(user_doc['created_at'])
    
    user = User(**user_doc)
    token = create_token(user.id, user.email)
    return {"token": token, "user": user}

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

@api_router.post("/audits", response_model=AuditDocument)
async def create_audit(audit_data: AuditCreate, current_user: User = Depends(get_current_user)):
    audit = AuditDocument(
        user_id=current_user.id,
        title=audit_data.title,
        sector=audit_data.sector,
        file_name=audit_data.file_name
    )
    
    doc = audit.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.audits.insert_one(doc)
    return audit

@api_router.get("/audits", response_model=List[AuditDocument])
async def get_audits(current_user: User = Depends(get_current_user)):
    audits = await db.audits.find({"user_id": current_user.id}, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    for audit in audits:
        if isinstance(audit.get('created_at'), str):
            audit['created_at'] = datetime.fromisoformat(audit['created_at'])
        if audit.get('analyzed_at') and isinstance(audit['analyzed_at'], str):
            audit['analyzed_at'] = datetime.fromisoformat(audit['analyzed_at'])
    
    return audits

@api_router.post("/audits/{audit_id}/analyze", response_model=AuditDocument)
async def analyze_audit(audit_id: str, current_user: User = Depends(get_current_user)):
    audit_doc = await db.audits.find_one({"id": audit_id, "user_id": current_user.id}, {"_id": 0})
    if not audit_doc:
        raise HTTPException(status_code=404, detail="Auditoría no encontrada")
    
    data_points = [np.random.uniform(0, 1) for _ in range(10)]
    analysis = analyze_with_ml(audit_doc['sector'], data_points)
    
    update_data = {
        "status": "completed",
        "risk_score": analysis['risk_score'],
        "risk_level": analysis['risk_level'],
        "trends": analysis['trends'],
        "recommendations": analysis['recommendations'],
        "analyzed_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.audits.update_one({"id": audit_id}, {"$set": update_data})
    
    updated = await db.audits.find_one({"id": audit_id}, {"_id": 0})
    if isinstance(updated.get('created_at'), str):
        updated['created_at'] = datetime.fromisoformat(updated['created_at'])
    if isinstance(updated.get('analyzed_at'), str):
        updated['analyzed_at'] = datetime.fromisoformat(updated['analyzed_at'])
    
    return AuditDocument(**updated)

@api_router.get("/audits/{audit_id}", response_model=AuditDocument)
async def get_audit(audit_id: str, current_user: User = Depends(get_current_user)):
    audit = await db.audits.find_one({"id": audit_id, "user_id": current_user.id}, {"_id": 0})
    if not audit:
        raise HTTPException(status_code=404, detail="Auditoría no encontrada")
    
    if isinstance(audit.get('created_at'), str):
        audit['created_at'] = datetime.fromisoformat(audit['created_at'])
    if audit.get('analyzed_at') and isinstance(audit['analyzed_at'], str):
        audit['analyzed_at'] = datetime.fromisoformat(audit['analyzed_at'])
    
    return AuditDocument(**audit)

@api_router.post("/quotes", response_model=QuoteRequest)
async def create_quote(quote_data: QuoteCreate):
    quote = QuoteRequest(**quote_data.model_dump())
    
    doc = quote.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.quotes.insert_one(doc)
    return quote

@api_router.get("/stats")
async def get_stats(current_user: User = Depends(get_current_user)):
    total_audits = await db.audits.count_documents({"user_id": current_user.id})
    completed_audits = await db.audits.count_documents({"user_id": current_user.id, "status": "completed"})
    pending_audits = await db.audits.count_documents({"user_id": current_user.id, "status": "pending"})
    
    audits = await db.audits.find({"user_id": current_user.id, "risk_score": {"$exists": True}}, {"_id": 0, "risk_score": 1}).to_list(100)
    avg_risk = np.mean([a['risk_score'] for a in audits]) if audits else 0
    
    return {
        "total_audits": total_audits,
        "completed_audits": completed_audits,
        "pending_audits": pending_audits,
        "avg_risk_score": float(avg_risk)
    }

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
