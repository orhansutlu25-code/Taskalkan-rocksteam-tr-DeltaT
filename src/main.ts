import "./style.css";
import Chart from "chart.js/auto";

type SummaryRow = {
  category: string;
  total_amount: number;
  average_amount: number;
  record_count: number;
};

type PreviewRow = {
  date: string;
  category: string;
  amount: number;
};

type AnalysisResponse = {
  filename: string;
  cleaned_record_count: number;
  excluded_record_count: number;
  summary: SummaryRow[];
  preview: PreviewRow[];
};

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error("#app elementi bulunamadı.");
}

app.innerHTML = `
  <main>
    <header>
      <p class="eyebrow">PYTHON + TYPESCRIPT</p>
      <h1>Veri Panosu</h1>
      <p class="subtitle">Kategorilere göre analiz sonuçları</p>
    </header>
    <section class="upload-panel">
      <label for="csv-file">CSV dosyası</label>
      <div class="upload-actions">
        <input id="csv-file" type="file" accept=".csv,text/csv" />
        <button id="analyze-button" type="button">Dosyayı Analiz Et</button>
      </div>
      <p class="requirements">Gerekli sütunlar: <code>date</code>, <code>category</code>, <code>amount</code></p>
    </section>
    <section class="status" id="status">Analiz etmek için bir CSV dosyası seçin.</section>
    <section class="dashboard" aria-label="Veri panosu">
      <article class="panel chart-panel">
        <h2>Kategori Toplamları</h2>
        <canvas id="summary-chart"></canvas>
      </article>
      <article class="panel table-panel">
        <h2>Özet Tablosu</h2>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Kategori</th>
                <th>Toplam</th>
                <th>Ortalama</th>
                <th>Kayıt</th>
              </tr>
            </thead>
            <tbody id="summary-table"></tbody>
          </table>
        </div>
      </article>
    </section>
    <article class="panel preview-panel">
      <h2>Dosya Önizleme</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Tarih</th>
              <th>Kategori</th>
              <th>Tutar</th>
            </tr>
          </thead>
          <tbody id="preview-table"></tbody>
        </table>
      </div>
    </article>
  </main>
`;

function renderTable(rows: SummaryRow[]): void {
  const table = document.querySelector<HTMLTableSectionElement>("#summary-table");
  if (!table) return;

  table.innerHTML = rows
    .map(
      (row) => `
        <tr>
          <td>${row.category}</td>
          <td>${row.total_amount.toFixed(2)}</td>
          <td>${row.average_amount.toFixed(2)}</td>
          <td>${row.record_count}</td>
        </tr>
      `,
    )
    .join("");
}

function renderChart(rows: SummaryRow[]): void {
  const canvas = document.querySelector<HTMLCanvasElement>("#summary-chart");
  if (!canvas) return;

  Chart.getChart(canvas)?.destroy();
  new Chart(canvas, {
    type: "bar",
    data: {
      labels: rows.map((row) => row.category),
      datasets: [
        {
          label: "Toplam",
          data: rows.map((row) => row.total_amount),
          backgroundColor: "#4f46e5",
          borderRadius: 8,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: "#e2e8f0" },
        },
      },
    },
  });
}

function renderPreview(rows: PreviewRow[]): void {
  const table = document.querySelector<HTMLTableSectionElement>("#preview-table");
  if (!table) return;

  table.innerHTML = rows
    .map(
      (row) => `
        <tr>
          <td>${row.date}</td>
          <td>${row.category}</td>
          <td>${row.amount}</td>
        </tr>
      `,
    )
    .join("");
}

async function analyzeFile(): Promise<void> {
  const fileInput = document.querySelector<HTMLInputElement>("#csv-file");
  const analyzeButton = document.querySelector<HTMLButtonElement>("#analyze-button");
  const status = document.querySelector<HTMLDivElement>("#status");
  const file = fileInput?.files?.[0];

  if (!file) {
    if (status) status.textContent = "Lütfen önce bir CSV dosyası seçin.";
    return;
  }

  const formData = new FormData();
  formData.append("file", file);

  if (analyzeButton) analyzeButton.disabled = true;
  if (status) status.textContent = "Dosya analiz ediliyor...";

  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      body: formData,
    });
    const result = (await response.json()) as AnalysisResponse & { detail?: string };

    if (!response.ok) {
      throw new Error(result.detail ?? "Dosya analiz edilemedi.");
    }

    renderTable(result.summary);
    renderChart(result.summary);
    renderPreview(result.preview);

    if (status) {
      status.textContent =
        `${result.filename}: ${result.cleaned_record_count} geçerli, ` +
        `${result.excluded_record_count} temizlenen satır`;
    }
  } catch (error) {
    if (status) {
      status.textContent =
        error instanceof Error
          ? error.message
          : "Dosya yüklenirken beklenmeyen bir hata oluştu.";
    }
  } finally {
    if (analyzeButton) analyzeButton.disabled = false;
  }
}

document.querySelector<HTMLButtonElement>("#analyze-button")?.addEventListener("click", () => {
  void analyzeFile();
});
