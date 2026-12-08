// Build entry for the self-hosted chart renderer. The workspace imports the bundle on demand.
import { assembleChartjs } from "flint-chart/chartjs";
import { Chart, BarController, BarElement, LineController, LineElement, PointElement, LinearScale, CategoryScale, Tooltip } from "chart.js";

Chart.register(BarController, BarElement, LineController, LineElement, PointElement, LinearScale, CategoryScale, Tooltip);

export function renderChart(canvas, plot) {
  const config = assembleChartjs({
    data: { values: plot.points.map(p => ({ category: p.label, value: Number(p.value) })) },
    semantic_types: { category: "Category", value: "Quantity" },
    chart_spec: {
      chartType: plot.kind === "line" ? "Line Chart" : "Bar Chart",
      encodings: { x: { field: "category" }, y: { field: "value" } },
    },
  });
  config.options.responsive = true;
  config.options.maintainAspectRatio = false;
  config.options.animation = false;
  config.options.scales.x.title = { display: true, text: plot.x };
  config.options.scales.y.title = { display: true, text: plot.y };
  config.options.plugins.tooltip = {
    enabled: true,
    callbacks: { label(context) {
      const point = plot.points[context.dataIndex] ?? plot.points.find(p => p.label === context.label);
      return point ? plot.y + ": " + point.value + " · baris " + point.row : context.formattedValue;
    } },
  };
  return new Chart(canvas, config);
}
