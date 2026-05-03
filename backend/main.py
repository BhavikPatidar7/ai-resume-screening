import os
import json
import pdfplumber
from groq import Groq
from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from typing import List
from dotenv import load_dotenv
import tempfile

load_dotenv()

client = Groq(api_key=os.environ.get("GROQ_API_KEY"))

app = FastAPI(title="ATS Resume Scorer API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def extract_text_from_pdf(file_bytes: bytes) -> str:
    with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as tmp:
        tmp.write(file_bytes)
        tmp_path = tmp.name
    try:
        text = ""
        with pdfplumber.open(tmp_path) as pdf:
            for page in pdf.pages:
                extracted = page.extract_text()
                if extracted:
                    text += extracted + "\n"
        return text.strip()
    finally:
        os.unlink(tmp_path)


def analyze_resume(job_description: str, resume_text: str, filename: str) -> dict:
    prompt = f"""You are an expert ATS (Applicant Tracking System) engine.
Analyze the resume against the job description and return a comprehensive ATS score breakdown.

JOB DESCRIPTION:
{job_description}

RESUME (file: {filename}):
{resume_text}

Return ONLY a valid JSON object with NO markdown, NO preamble, NO explanation.
Use exactly this structure:

{{
  "candidate_name": "Full name from resume or Unknown",
  "email": "email if found or null",
  "phone": "phone if found or null",
  "current_title": "current or most recent job title or null",
  "experience_years": 0,
  "ats_score": 0,
  "score_breakdown": {{
    "keyword_match": 0,
    "skills_match": 0,
    "experience_match": 0,
    "education_match": 0,
    "format_score": 0
  }},
  "matched_keywords": ["keyword1"],
  "missing_keywords": ["keyword1"],
  "matched_skills": ["skill1"],
  "missing_skills": ["skill1"],
  "recommendation": "Shortlist",
  "summary": "2-3 sentence ATS analysis summary",
  "strengths": ["strength1"],
  "weaknesses": ["weakness1"]
}}

All integer fields must be numbers 0-100. recommendation must be exactly one of: Shortlist, Maybe, Reject."""

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=1000,
    )

    text = response.choices[0].message.content.strip()

    if text.startswith("```"):
        parts = text.split("```")
        text = parts[1] if len(parts) > 1 else text
        if text.startswith("json"):
            text = text[4:]
    text = text.strip()

    result = json.loads(text)
    result["filename"] = filename
    return result


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.post("/api/ats-score")
async def ats_score_resumes(
    job_description: str = Form(...),
    resumes: List[UploadFile] = File(...)
):
    if not job_description.strip():
        raise HTTPException(status_code=400, detail="Job description is required.")
    if not resumes:
        raise HTTPException(status_code=400, detail="At least one resume PDF is required.")

    results = []
    errors = []

    for resume_file in resumes:
        if not resume_file.filename.lower().endswith(".pdf"):
            errors.append({"filename": resume_file.filename, "error": "Only PDF files are supported."})
            continue
        try:
            file_bytes = await resume_file.read()
            resume_text = extract_text_from_pdf(file_bytes)
            if not resume_text:
                errors.append({"filename": resume_file.filename, "error": "No text could be extracted."})
                continue
            analysis = analyze_resume(job_description, resume_text, resume_file.filename)
            results.append(analysis)
        except json.JSONDecodeError:
            errors.append({"filename": resume_file.filename, "error": "AI response parse error."})
        except Exception as e:
            errors.append({"filename": resume_file.filename, "error": str(e)})

    results.sort(key=lambda x: x.get("ats_score", 0))

    return JSONResponse({
        "results": results,
        "errors": errors,
        "total": len(results),
        "shortlisted": len([r for r in results if r.get("recommendation") == "Shortlist"]),
        "maybe": len([r for r in results if r.get("recommendation") == "Maybe"]),
        "rejected": len([r for r in results if r.get("recommendation") == "Reject"]),
        "avg_score": round(sum(r.get("ats_score", 0) for r in results) / len(results), 1) if results else 0,
        "top_score": max((r.get("ats_score", 0) for r in results), default=0),
    })