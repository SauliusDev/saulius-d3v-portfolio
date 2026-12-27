import screener from "./waves-screener.webp?url";
import waves from "./waves-trading.webp?url";
import detail from "./score-detail.webp?url";
import "./showcase.css";

export const quantSlug = "quant-trading-web3-ml-etl";
export const quantArtwork = [
  { value: "presentation", label: "Presentation" },
  { value: "workbench", label: "Workbench" },
  { value: "two-surfaces", label: "Two Surfaces" },
  { value: "spec-sheet", label: "Spec Sheet" },
];

const screenerImage = `<img src="${screener}" alt="Waves Screener with market tickers, filters, and a ranked stock table" width="1660" height="1043">`;
const wavesImage = `<img src="${waves}" alt="The public Waves Trading landing page" width="1120" height="697">`;
const scoreImage = `<img src="${detail}" alt="Close-up of the score and factor columns from Waves Screener" width="820" height="447">`;

// These are the five stages from the original architecture diagram, arranged for a wide frame.
const pipeline = [
  ["Data pipelines", [["Historical / live adapters", "Market data"], ["Data processing", "Clean and validate"], ["Strategy data adapter", "Merge and features"], ["Strategy DB", "Reusable data"]]],
  ["Research", [["Signal / risk models", "Factors and guardrails"], ["Strategy", "Factor + risk"], ["Statistical validation", "Stability vs. baseline"]]],
  ["Backtesting", [["Backtest engine", "Sensitivity and walk-forward"], ["Stats + UI", "Metrics and visualizations"]]],
  ["Live incubation", [["Main process", "Orchestration"], ["State / metrics / logs", "State DB, Prometheus, Loki"], ["Monitoring UI", "Health and account state"]]],
  ["Trading live", [["Trading API adapters", "Per broker or platform"], ["Brokers / exchanges", "Execution"]], "Alerts and multi-alpha dashboard"],
];

const architecturePanel = `
  <div class="quant-presentation-lead">
    <div class="quant-presentation-title">Quant Research System</div>
    <p>Market data, signal research, risk, and execution planning.</p>
  </div>
  <div class="quant-pipeline">
    <div class="quant-pipeline-label">System architecture</div>
    <ol>
      ${pipeline.map(([stage, nodes, support], index) => `
        <li>
          <div class="quant-stage-title"><span>${String(index + 1).padStart(2, "0")}</span> ${stage}</div>
          <ul>${nodes.map(([name, detail]) => `<li><strong>${name}</strong><small>${detail}</small></li>`).join("")}</ul>
          ${support ? `<span class="quant-stage-support">${support}</span>` : ""}
        </li>`).join("")}
    </ol>
  </div>`;

const productPanel = `
  <div class="quant-presentation-lead">
    <div class="quant-presentation-title">Waves Trading<br>and the screener</div>
  </div>
  <figure class="quant-presentation-screener"><figcaption>Waves Screener</figcaption>${screenerImage}</figure>
  <figure class="quant-presentation-waves"><figcaption>Waves Trading</figcaption>${wavesImage}</figure>`;

const layouts = {
  workbench: screenerImage,
  "two-surfaces": `
    <figure>${screenerImage}<figcaption>Waves Screener</figcaption></figure>
    <figure>${wavesImage}<figcaption>Waves Trading</figcaption></figure>`,
  "spec-sheet": `
    <figure>${screenerImage}<figcaption>Stock screener</figcaption></figure>
    <div class="quant-sheet-rail">
      <div class="quant-sheet-caption">Waves<br>Screener</div>
      <figure>${scoreImage}<figcaption>Score detail</figcaption></figure>
    </div>`,
};

function mountPresentation(preview) {
  preview.innerHTML = `
    <div class="quant-presentation-switch" role="group" aria-label="Presentation panels">
      <button type="button" aria-pressed="true">Architecture</button>
      <button type="button" aria-pressed="false">Product screens</button>
    </div>
    <div class="quant-artwork quant-presentation" data-layout="presentation-architecture">${architecturePanel}</div>
    <div class="quant-artwork quant-presentation" data-layout="presentation-screens" hidden>${productPanel}</div>`;

  const buttons = [...preview.querySelectorAll("button")];
  const panels = [...preview.querySelectorAll(".quant-presentation")];
  for (const [index, button] of buttons.entries()) {
    button.addEventListener("click", () => {
      buttons.forEach((toggle, position) => {
        const selected = position === index;
        toggle.setAttribute("aria-pressed", String(selected));
        panels[position].hidden = !selected;
      });
    });
  }
}

export function showQuantArtwork(gallery, choice) {
  gallery.querySelector(".quant-preview")?.remove();
  const layout = layouts[choice];
  if (!layout && choice !== "presentation") return;

  const heading = gallery.querySelector("#showcase-title");
  const preview = document.createElement("div");
  preview.className = "quant-preview";
  if (choice === "presentation") {
    mountPresentation(preview);
  } else {
    const frame = document.createElement("div");
    frame.className = "quant-artwork";
    frame.dataset.layout = choice;
    frame.innerHTML = layout;
    preview.append(frame);
  }
  const headingBlock = heading.parentElement === gallery ? heading : heading.parentElement;
  headingBlock.after(preview);
}
