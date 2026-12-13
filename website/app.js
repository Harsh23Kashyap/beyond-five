import { predict, select } from "./engine.js";
const $ = (id) => document.getElementById(id);
let data, state;
const label = (family) => {
  const [model, configuration] = family.split("-209M");
  const epochs = configuration.match(/^x(\d+)/)[1];
  return `${model.replace("1_4b4k", "1.4B").replace("m4k", "M")} · ${epochs} epochs · WD ${family.split("-wd")[1]}`;
};
function element(name, attributes, text) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", name);
  for (const [key, value] of Object.entries(attributes))
    node.setAttribute(key, value);
  if (text !== undefined) node.textContent = text;
  return node;
}
function render() {
  if (!data) return;
  const family = $("family").value,
    method = document.querySelector('input[name="law"]:checked').value;
  state = select(data, family, method, $("deletion").value);
  const { fit, observations, values } = state;
  $("limit").textContent = fit.limit.toFixed(5);
  $("prediction").textContent = fit.prediction_10.toFixed(5);
  const held = values.filter((v) => v.use === "Held out");
  $("error").textContent = held.length
    ? `${held.length} held-out points · mean error ${(held.reduce((s, v) => s + v.absolute_error, 0) / held.length).toFixed(5)}`
    : "No larger held-out observations for this configuration";
  const limits = state.result.deletions
    .filter((d) => d.parameters)
    .map((d) => d.limit);
  $("interpretation").textContent = limits.length
    ? `Deleting one point moves this curve’s fitted limit between ${Math.min(...limits).toFixed(5)} and ${Math.max(...limits).toFixed(5)}. This range is sensitivity, not a confidence interval.`
    : "Deletion fits unavailable: too few observations would remain for this three-parameter curve. The absent K=2 measurement is not filled in.";
  $("plot-caption").textContent = label(family) + " · " + method + " curve";
  $("table-caption").textContent =
    label(family) +
    "; " +
    method +
    "; " +
    (state.removed === "none"
      ? "all fitting observations kept"
      : "removed K=" + state.removed);
  $("rows").replaceChildren(
    ...values.map((v) => {
      const tr = document.createElement("tr");
      for (const value of [
        v.members,
        v.observed.toFixed(7),
        v.use,
        v.prediction.toFixed(7),
        v.absolute_error.toFixed(7),
      ]) {
        const td = document.createElement("td");
        td.textContent = value;
        tr.append(td);
      }
      return tr;
    }),
  );
  draw();
}
function draw() {
  const svg = $("plot");
  svg.replaceChildren();
  svg.append(
    element("title", { id: "plot-title" }, "Ensemble loss by member count"),
    element(
      "desc",
      { id: "plot-desc" },
      `${label(state.family)}. ${state.method} curve, ${state.removed === "none" ? "all observations retained" : "observation " + state.removed + " removed"}. Measured values and predictions follow in a table.`,
    ),
  );
  const { observations, fit } = state;
  const width = svg.clientWidth < 600 ? 600 : 1000;
  svg.setAttribute("viewBox", `0 0 ${width} 440`);
  const right = width - 28;
  const sampled = Array.from({ length: 181 }, (_, i) => ({
    k: 1 + i / 20,
    y: predict(fit.parameters, 1 + i / 20),
  }));
  const all = [...observations.map((r) => r.loss), ...sampled.map((r) => r.y)];
  const min = Math.min(...all) - 0.02,
    max = Math.max(...all) + 0.02;
  const x = (k) => 76 + ((k - 1) / 9) * (right - 76),
    y = (v) => 350 - ((v - min) / (max - min)) * 300;
  for (let i = 0; i <= 4; i++) {
    const value = min + ((max - min) * i) / 4;
    svg.append(
      element("line", {
        x1: 76,
        x2: right,
        y1: y(value),
        y2: y(value),
        stroke: "#607884",
        "stroke-width": 0.6,
      }),
      element(
        "text",
        { x: 62, y: y(value) + 5, "text-anchor": "end" },
        value.toFixed(2),
      ),
    );
  }
  svg.append(
    element("rect", {
      x: x(5.05),
      y: 35,
      width: x(10) - x(5.05),
      height: 315,
      fill: "#ffc777",
      opacity: 0.065,
    }),
  );
  for (let k = 1; k <= 10; k++)
    svg.append(
      element("text", { x: x(k), y: 384, "text-anchor": "middle" }, String(k)),
    );
  svg.append(
    element(
      "text",
      { x: (76 + right) / 2, y: 423, "text-anchor": "middle" },
      "Ensemble members",
    ),
    element("text", { x: 76, y: 21 }, "DCLM loss ↓"),
    element(
      "text",
      { x: x(7.4), y: 21, "text-anchor": "middle" },
      "HELD-OUT REGION",
    ),
  );
  svg.append(
    element("path", {
      class: "curve",
      d: sampled
        .map(
          (p, i) =>
            (i ? "L" : "M") + x(p.k).toFixed(2) + "," + y(p.y).toFixed(2),
        )
        .join(" "),
    }),
  );
  for (const r of observations) {
    const removed = r.members === Number(state.removed);
    const node = removed
      ? element("path", {
          d: `M${x(r.members) - 6},${y(r.loss) - 6}l12,12m0,-12l-12,12`,
          stroke: "#f4f1e9",
          "stroke-width": 2,
        })
      : element("circle", {
          cx: x(r.members),
          cy: y(r.loss),
          r: 5.5,
          fill: r.members > 5 ? "#ffc777" : "#f4f1e9",
          stroke: "#172e3f",
          "stroke-width": 1.5,
        });
    node.append(
      element(
        "title",
        {},
        `K=${r.members}, measured loss ${r.loss}${removed ? ", removed" : ""}`,
      ),
    );
    svg.append(node);
  }
}
function updateDeletions() {
  const family = $("family").value,
    method = document.querySelector('input[name="law"]:checked').value;
  const result = data.results.find(
    (r) => r.family === family && r.method === method,
  );
  $("deletion").replaceChildren(
    new Option("Keep all observations", "none"),
    ...result.deletions
      .filter((d) => d.parameters)
      .map((d) => new Option(`Remove K=${d.removed}`, d.removed)),
  );
  render();
}
function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function load() {
  $("load-status").textContent = "Loading saved evidence…";
  $("retry").hidden = true;
  try {
    const response = await fetch("./data.json");
    if (!response.ok) throw new Error("HTTP " + response.status);
    const incoming = await response.json();
    if (incoming.observations.length !== 57 || incoming.results.length !== 18)
      throw new Error("Unexpected evidence shape");
    data = incoming;
    $("family").replaceChildren(
      ...[...new Set(data.observations.map((r) => r.family))]
        .sort()
        .map((f) => new Option(label(f), f)),
    );
    for (const id of [
      "family",
      "law-control",
      "deletion",
      "export",
      "csv",
      "reveal",
    ])
      $(id).disabled = false;
    $("load-status").textContent =
      "57 measured losses loaded. Curves replay saved fits; no model is trained here.";
    updateDeletions();
  } catch (error) {
    data = null;
    for (const id of [
      "family",
      "law-control",
      "deletion",
      "export",
      "csv",
      "reveal",
    ])
      $(id).disabled = true;
    $("load-status").textContent =
      "The saved evidence could not load. " +
      error.message +
      ". Retry to restore the desk.";
    $("retry").hidden = false;
  }
}
$("family").addEventListener("change", updateDeletions);
document
  .querySelectorAll('input[name="law"]')
  .forEach((r) => r.addEventListener("change", updateDeletions));
$("deletion").addEventListener("change", render);
$("retry").addEventListener("click", load);
$("reveal").addEventListener("click", () => {
  const path = document.querySelector(".curve");
  path.classList.remove("replay");
  requestAnimationFrame(() =>
    requestAnimationFrame(() => path.classList.add("replay")),
  );
});
try {
  $("notes").value = localStorage.getItem("beyond-five-notes") || "";
} catch {
  $("note-status").textContent = "Browser storage is unavailable.";
}
$("notes").addEventListener("input", () => {
  try {
    localStorage.setItem("beyond-five-notes", $("notes").value);
    $("note-status").textContent = "Notes saved locally.";
  } catch {
    $("note-status").textContent =
      "Notes cannot be saved; export to keep them.";
  }
});
$("clear").addEventListener("click", () => {
  $("notes").value = "";
  try {
    localStorage.removeItem("beyond-five-notes");
  } catch {}
  $("note-status").textContent = "Notes cleared.";
});
$("export").addEventListener("click", () => {
  if (state)
    download(
      "beyond-five-review.json",
      JSON.stringify(
        {
          study: "Beyond Five",
          ...state,
          notes: $("notes").value,
          limitations:
            "Deletion ranges are not confidence intervals. No new training or full paper reproduction.",
        },
        null,
        2,
      ) + "\n",
      "application/json",
    );
});
$("csv").addEventListener("click", () => {
  if (state)
    download(
      "beyond-five-measurements.csv",
      "members,observed_loss,use,prediction,absolute_error\n" +
        state.values
          .map((v) =>
            [v.members, v.observed, v.use, v.prediction, v.absolute_error].join(
              ",",
            ),
          )
          .join("\n") +
        "\n",
      "text/csv",
    );
});
load();

window.addEventListener("resize", () => {
  if (state) draw();
});
