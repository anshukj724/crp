(() => {
  "use strict";
  const byId = (id) => document.getElementById(id);
  const form = byId("riskForm");
  const button = byId("submitBtn");
  const error = byId("errorNote");
  const verdict = byId("verdict");
  const income = byId("person_income");
  const amount = byId("loan_amnt");
  const ratio = byId("loan_percent_income");
  const circumference = 2 * Math.PI * 86;

  function updateRatio() {
    if (+income.value > 0 && +amount.value >= 0) {
      ratio.value = (+amount.value / +income.value).toFixed(2);
    }
  }
  income.addEventListener("input", updateRatio);
  amount.addEventListener("input", updateRatio);
  updateRatio();

  fetch("/health").then((response) => {
    if (!response.ok) throw new Error("Service unavailable");
    byId("apiDot").classList.add("ok");
    byId("apiStatusText").textContent = "Service ready";
  }).catch(() => {
    byId("apiDot").classList.add("down");
    byId("apiStatusText").textContent = "Service offline";
  });

  function render(data) {
    const percent = Math.max(0, Math.min(100, data.default_probability * 100));
    const high = data.default_prediction === 1;
    byId("emptyState").hidden = true;
    verdict.hidden = false;
    byId("gaugeFill").style.stroke = high ? "var(--risk)" : "var(--accent)";
    byId("gaugeFill").style.strokeDashoffset = circumference * (1 - percent / 100);
    byId("gaugeThreshold").style.transform = `rotate(${data.threshold * 360}deg)`;
    byId("probNumber").textContent = percent.toFixed(1);
    byId("stampBadge").classList.toggle("risk-high", high);
    byId("stampText").textContent = high ? "HIGH RISK" : "LOW RISK";
    byId("factProb").textContent = percent.toFixed(1) + "%";
    byId("factThreshold").textContent = (data.threshold * 100).toFixed(1) + "%";
    byId("factResult").textContent = data.Result;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    error.hidden = true;
    button.disabled = true;
    button.classList.add("loading");
    button.querySelector(".btn-label").textContent = "Assessing…";
    const payload = {
      person_age: +byId("person_age").value,
      person_income: +income.value,
      person_home_ownership: byId("person_home_ownership").value,
      person_emp_length: +byId("person_emp_length").value,
      loan_intent: byId("loan_intent").value,
      loan_grade: byId("loan_grade").value,
      loan_amnt: +amount.value,
      loan_int_rate: +byId("loan_int_rate").value,
      loan_percent_income: +ratio.value,
      cb_person_default_on_file: byId("cb_person_default_on_file").value,
      cb_person_cred_hist_length: +byId("cb_person_cred_hist_length").value
    };
    try {
      const response = await fetch("/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error("Check the input values and try again.");
      render(await response.json());
    } catch (err) {
      error.textContent = err.message === "Failed to fetch"
        ? "The model service is unavailable. Please try again later." : err.message;
      error.hidden = false;
    } finally {
      button.disabled = false;
      button.classList.remove("loading");
      button.querySelector(".btn-label").textContent = "Run assessment";
    }
  });
})();
