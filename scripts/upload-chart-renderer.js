// Build entry for the self-hosted renderer. Loaded only for verified chart series.
import { assembleChartjs } from "flint-chart/chartjs";
import { Chart, BarController, BarElement, LineController, LineElement, PointElement, LinearScale, CategoryScale, Tooltip } from "chart.js";

Chart.register(BarController, BarElement, LineController, LineElement, PointElement, LinearScale, CategoryScale, Tooltip);

export function chartConfig(plot, { locale, valueAxis, formattedValues, sourceLabels }) {
  const values = plot.points.map(p => ({ category: p.label, value: Number(p.value) }));
  const config = assembleChartjs({
    data: { values }, semantic_types: { category: "Category", value: "Quantity" },
    chart_spec: {
      chartType: plot.kind === "line" ? "Line Chart" : "Bar Chart",
      encodings: { x: { field: "category" }, y: { field: "value" } },
    },
  });
  // Flint may sort categories alphabetically. Labels, values, and citations must
  // all use the original verified point order (especially fiscal periods).
  config.data.labels = values.map(v => v.category);
  Object.assign(config.data.datasets[0], { label: valueAxis, data: values.map(v => v.value) });
  Object.assign(config.options, { locale, responsive: true, maintainAspectRatio: false, animation: false });
  Object.assign(config.options.scales.x.title, { display: true, text: plot.x });
  Object.assign(config.options.scales.x.ticks, { autoSkip: true, maxTicksLimit: 12 });
  Object.assign(config.options.scales.y.title, { display: true, text: valueAxis });
  config.options.plugins.tooltip = {
    enabled: true,
    callbacks: {
      label: ({ dataIndex }) => valueAxis + ": " + formattedValues[dataIndex],
      afterLabel: ({ dataIndex }) => sourceLabels[dataIndex] || "",
    },
  };
  return config;
}

export function renderChart(canvas, plot, presentation) {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");
  try {
    return new Chart(context, chartConfig(plot, presentation));
  } catch (error) {
    Chart.getChart(canvas)?.destroy();
    throw error;
  }
}
