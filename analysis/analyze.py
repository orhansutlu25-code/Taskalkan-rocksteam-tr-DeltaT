from __future__ import annotations

import argparse
import json
from pathlib import Path

import matplotlib
import pandas as pd

matplotlib.use("Agg")
from matplotlib import pyplot as plt


def analyze(input_path: Path, output_dir: Path, chart_path: Path) -> pd.DataFrame:
    frame = pd.read_csv(input_path)
    required_columns = {"date", "category", "amount"}
    missing_columns = required_columns.difference(frame.columns)
    if missing_columns:
        raise ValueError(f"Eksik sütunlar: {', '.join(sorted(missing_columns))}")

    frame["date"] = pd.to_datetime(frame["date"], errors="coerce")
    frame["amount"] = pd.to_numeric(frame["amount"], errors="coerce")
    frame = frame.dropna(subset=["date", "category", "amount"])

    summary = (
        frame.groupby("category", as_index=False)
        .agg(
            total_amount=("amount", "sum"),
            average_amount=("amount", "mean"),
            record_count=("amount", "count"),
        )
        .sort_values("total_amount", ascending=False)
    )

    output_dir.mkdir(parents=True, exist_ok=True)
    chart_path.parent.mkdir(parents=True, exist_ok=True)

    summary.to_csv(output_dir / "summary.csv", index=False)
    summary.to_json(output_dir / "summary.json", orient="records", force_ascii=False)

    fig, ax = plt.subplots(figsize=(8, 5))
    ax.bar(summary["category"], summary["total_amount"], color="#4f46e5")
    ax.set_title("Kategoriye Göre Toplam Tutar")
    ax.set_xlabel("Kategori")
    ax.set_ylabel("Toplam")
    ax.grid(axis="y", linestyle="--", alpha=0.25)
    fig.tight_layout()
    fig.savefig(chart_path, dpi=150)
    plt.close(fig)

    return summary


def main() -> None:
    project_root = Path(__file__).resolve().parent.parent
    parser = argparse.ArgumentParser(description="CSV verisini temizler ve özetler.")
    parser.add_argument("--input", type=Path, default=project_root / "data" / "sample.csv")
    parser.add_argument("--output", type=Path, default=project_root / "public" / "data")
    parser.add_argument("--chart", type=Path, default=project_root / "public" / "data" / "sales.png")
    args = parser.parse_args()

    summary = analyze(args.input, args.output, args.chart)
    print(json.dumps(summary.to_dict(orient="records"), ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
