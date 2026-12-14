import "./style.css";
import Chart from "chart.js/auto";

type SummaryRow = {
  category: string;
  total_amount: number;
  average_amount: number;
  record_count: number;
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
    <section class="status" id="status">Veriler yükleniyor...</section>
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
  </main>
`;

async function loadSummary(): Promise<SummaryRow[]> {
  const response = await fetch("/data/summary.json");
  if (!response.ok) {
    throw new Error(`Veriler yüklenemedi: ${response.status}`);
  }
  return response.json() as Promise<SummaryRow[]>;
}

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

async function initialize(): Promise<void> {
  try {
    const rows = await loadSummary();
    const status = document.querySelector<HTMLDivElement>("#status");
    if (rows.length === 0) {
      if (status) status.textContent = "Analiz henüz çalıştırılmadı.";
    } else {
      if (status) status.textContent = `${rows.length} kategori yüklendi`;
      renderTable(rows);
      renderChart(rows);
    }
  } catch (error) {
    const status = document.querySelector<HTMLDivElement>("#status");
    if (status) {
      status.textContent = error instanceof Error ? error.message : "Veriler yüklenemedi.";
    }
  }
}

void initialize();
