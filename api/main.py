from __future__ import annotations

import io

import pandas as pd
from fastapi import FastAPI, File, HTTPException, UploadFile

app = FastAPI(title="Delta-T veri analizi")


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/analyze")
async def analyze(file: UploadFile = File(...)) -> dict[str, object]:
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Yalnızca CSV dosyası yükleyebilirsiniz.")

    contents = await file.read()
    if not contents:
        raise HTTPException(status_code=400, detail="Dosya boş.")

    try:
        frame = pd.read_csv(io.BytesIO(contents))
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"CSV okunamadı: {exc}") from exc

    required_columns = {"date", "category", "amount"}
    missing_columns = required_columns.difference(frame.columns)
    if missing_columns:
        raise HTTPException(
            status_code=400,
            detail=f"Eksik sütunlar: {', '.join(sorted(missing_columns))}",
        )

    frame["date"] = pd.to_datetime(frame["date"], errors="coerce")
    frame["amount"] = pd.to_numeric(frame["amount"], errors="coerce")
    cleaned = frame.dropna(subset=["date", "category", "amount"]).copy()
    cleaned["date"] = cleaned["date"].dt.strftime("%Y-%m-%d")

    if cleaned.empty:
        raise HTTPException(status_code=400, detail="Geçerli veri satırı bulunamadı.")

    summary = (
        cleaned.groupby("category", as_index=False)
        .agg(
            total_amount=("amount", "sum"),
            average_amount=("amount", "mean"),
            record_count=("amount", "count"),
        )
        .sort_values("total_amount", ascending=False)
    )

    return {
        "filename": file.filename,
        "cleaned_record_count": len(cleaned),
        "excluded_record_count": len(frame) - len(cleaned),
        "summary": summary.to_dict(orient="records"),
        "preview": cleaned.head(20).to_dict(orient="records"),
    }
