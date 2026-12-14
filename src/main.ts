import Papa from "papaparse";
import "./style.css";
import Chart from "chart.js/auto";

document.querySelector("#app")!.innerHTML = `
<main><header><h1>Veri Panosu</h1></header>
<section class="upload-panel"><label for="csv">CSV dosyası</label>
<div class="upload-actions"><input id="csv" type="file" accept=".csv,text/csv">
<button id="analyze">Dosyayı Analiz Et</button></div></section>
<p class="status" role="status"></p>
<section id="results" hidden><div class="upload-actions">
<label>Gruplama <select id="group"></select></label>
<label>Değer <select id="value"></select></label>
<button id="download-chart" type="button">Grafiği PNG olarak indir</button></div>
<div class="dashboard"><article class="panel chart-panel"><h2>Grafik</h2><canvas></canvas></article>
<article class="panel"><h2>Özet Tablosu</h2><div class="table-wrap"><table id="summary"></table></div></article></div>
<article class="panel"><h2>Dosya Önizleme</h2><div class="table-wrap"><table id="preview"></table></div></article></section></main>`;

const group = document.querySelector<HTMLSelectElement>("#group")!;
const value = document.querySelector<HTMLSelectElement>("#value")!;
const status = document.querySelector<HTMLElement>(".status")!;
const results = document.querySelector<HTMLElement>("#results")!;
const button = document.querySelector<HTMLButtonElement>("#analyze")!;
let rows: string[][] = [];
let chart: Chart | undefined;

function table(id: string, headers: string[], records: string[][]) {
  const target = document.querySelector<HTMLTableElement>(id)!;
  target.replaceChildren();
  const head = target.createTHead().insertRow();
  for (const name of headers) {
    const cell = document.createElement("th");
    cell.textContent = name;
    head.append(cell);
  }
  const body = target.createTBody();
  for (const record of records) {
    const row = body.insertRow();
    for (const item of record) row.insertCell().textContent = item;
  }
}

function numeric(cell: string) {
  return cell.trim() ? Number(cell.trim().replace(",", ".")) : NaN;
}

function draw() {
  const totals = new Map<string, {sum: number; count: number}>();
  const counting = value.value === "-1";
  for (const row of rows) {
    const label = row[Number(group.value)] || "(Boş)";
    const amount = counting ? 1 : numeric(row[Number(value.value)]);
    if (!Number.isFinite(amount)) continue;
    const item = totals.get(label) ?? {sum: 0, count: 0};
    item.sum += amount;
    item.count++;
    totals.set(label, item);
  }
  const title = value.selectedOptions[0].text;
  chart?.destroy();
  chart = new Chart(document.querySelector("canvas")!, {
    type: "bar", data: {labels: [...totals.keys()], datasets: [{
      label: title, data: [...totals.values()].map(item => item.sum), backgroundColor: "#4f46e5"
    }]}
  });
  table("#summary", [group.selectedOptions[0].text, title, ...(counting ? [] : ["Ortalama", "Kayıt"])],
    [...totals].map(([key, item]) => [key, String(item.sum), ...(counting ? [] : [(item.sum / item.count).toFixed(2), String(item.count)])]));
}
group.onchange = value.onchange = draw;
document.querySelector<HTMLButtonElement>("#download-chart")!.onclick = () => {
  if (!chart) return;
  chart.stop();
  chart.update("none");
  const link = document.createElement("a");
  link.href = chart.toBase64Image("image/png");
  link.download = "delta-t-grafik.png";
  link.click();
};
button.onclick = async () => {
  const file = document.querySelector<HTMLInputElement>("#csv")!.files?.[0];
  if (!file) { status.textContent = "Önce bir CSV seçin."; return; }
  button.disabled = true;
  results.hidden = true;
  status.textContent = "CSV okunuyor…";
  try {
    const parsed = Papa.parse<string[]>(await file.text(), {skipEmptyLines: "greedy"});
    const error = parsed.errors.find(issue => issue.code !== "UndetectableDelimiter");
    if (error) throw new Error("CSV okunamadı: " + error.message);
    const [headers, ...records] = parsed.data;
    if (!headers || !records.length || records.some(row => row.length !== headers.length)) {
      throw new Error("Başlıklar ve her satırda aynı sayıda sütun gerekli.");
    }
    rows = records;
    group.replaceChildren();
    value.replaceChildren(new Option("Kayıt sayısı", "-1"));
    headers.forEach((name, index) => {
      group.add(new Option(name, String(index)));
      const cells = rows.map(row => row[index]).filter(cell => cell.trim());
      if (cells.length && cells.every(cell => Number.isFinite(numeric(cell)))) {
        value.add(new Option(name + " toplamı", String(index)));
      }
    });
    const numericIndices = new Set(Array.from(value.options, option => Number(option.value)));
    const category = headers.findIndex((_, index) => !numericIndices.has(index) && new Set(rows.map(row => row[index])).size < rows.length);
    if (category >= 0) group.selectedIndex = category;
    const measure = Array.from(value.options).slice(1).find(option => option.value !== group.value);
    if (measure) value.value = measure.value;
    table("#preview", headers, rows.slice(0, 20));
    results.hidden = false;
    draw();
    status.textContent = file.name + ": " + rows.length + " veri satırı";
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : "CSV okunamadı.";
  } finally { button.disabled = false; }
};
