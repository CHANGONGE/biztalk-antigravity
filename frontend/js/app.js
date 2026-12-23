const API_BASE = window.location.protocol === "file:" ? "http://localhost:8000" : "";

const TARGET_GUIDES = {
  boss: "격식 있고 공손한 경어체로 변환합니다.",
  colleague: "정중하고 협조적인 업무 어조로 변환합니다.",
  client: "친절하고 신뢰감을 주는 서비스 어조로 변환합니다.",
  team: "간결하고 실무적인 어조로 변환합니다.",
};

const targetButtons = document.querySelectorAll(".target-btn");
const targetGuideEl = document.getElementById("targetGuide");
const inputTextEl = document.getElementById("inputText");
const charCountEl = document.getElementById("charCount");
const clearBtn = document.getElementById("clearBtn");
const outputTextEl = document.getElementById("outputText");
const resultPanelEl = document.getElementById("resultPanel");
const convertBtn = document.getElementById("convertBtn");
const copyBtn = document.getElementById("copyBtn");
const loadingIndicator = document.getElementById("loadingIndicator");
const statusMessageEl = document.getElementById("statusMessage");

let copyFeedbackTimer = null;

function showStatus(message, type = "error") {
  statusMessageEl.textContent = message;
  statusMessageEl.className = `status-message ${type}`;
  statusMessageEl.hidden = false;
}

function clearStatus() {
  statusMessageEl.textContent = "";
  statusMessageEl.hidden = true;
}

function setLoading(isLoading) {
  convertBtn.disabled = isLoading;
  loadingIndicator.hidden = !isLoading;
}

function updateInputMeta() {
  const length = inputTextEl.value.length;
  charCountEl.textContent = `${length}자`;
  clearBtn.disabled = length === 0;
}

function extractErrorMessage(data) {
  if (!data || !data.detail) {
    return "변환 요청 처리에 실패했습니다.";
  }
  if (typeof data.detail === "string") {
    return data.detail;
  }
  if (Array.isArray(data.detail) && data.detail.length > 0) {
    return data.detail[0].msg || "입력값을 다시 확인해주세요.";
  }
  return "변환 요청 처리에 실패했습니다.";
}

targetButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    targetButtons.forEach((item) => {
      item.classList.remove("active");
      item.setAttribute("aria-pressed", "false");
    });
    btn.classList.add("active");
    btn.setAttribute("aria-pressed", "true");
    targetGuideEl.textContent = TARGET_GUIDES[btn.dataset.target] || "";
  });
});

inputTextEl.addEventListener("input", () => {
  updateInputMeta();
  if (!statusMessageEl.hidden && statusMessageEl.classList.contains("error")) {
    clearStatus();
  }
});

inputTextEl.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
    event.preventDefault();
    convertTone();
  }
});

clearBtn.addEventListener("click", () => {
  inputTextEl.value = "";
  updateInputMeta();
  clearStatus();
  inputTextEl.focus();
});

async function convertTone() {
  const text = inputTextEl.value.trim();
  const activeTarget = document.querySelector(".target-btn.active")?.dataset.target;

  clearStatus();

  if (!text) {
    showStatus("변환할 내용을 입력해주세요.", "error");
    inputTextEl.focus();
    return;
  }

  if (!activeTarget) {
    showStatus("받는 사람을 선택해주세요.", "error");
    return;
  }

  setLoading(true);
  copyBtn.disabled = true;

  try {
    const response = await fetch(`${API_BASE}/api/convert`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, target_audience: activeTarget }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(extractErrorMessage(data));
    }

    outputTextEl.value = data.converted_text;
    const hasResult = Boolean(data.converted_text);
    copyBtn.disabled = !hasResult;
    resultPanelEl.classList.toggle("has-result", hasResult);
  } catch (error) {
    showStatus(error.message || "변환 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.", "error");
  } finally {
    setLoading(false);
  }
}

async function copyResult() {
  const resultText = outputTextEl.value;
  if (!resultText) return;

  try {
    await navigator.clipboard.writeText(resultText);
  } catch {
    outputTextEl.select();
    document.execCommand("copy");
  }

  copyBtn.textContent = "복사됨";
  copyBtn.classList.add("copied");
  showStatus("변환 결과를 클립보드에 복사했습니다.", "success");

  if (copyFeedbackTimer) {
    clearTimeout(copyFeedbackTimer);
  }
  copyFeedbackTimer = setTimeout(() => {
    copyBtn.textContent = "복사하기";
    copyBtn.classList.remove("copied");
  }, 1800);
}

convertBtn.addEventListener("click", convertTone);
copyBtn.addEventListener("click", copyResult);
updateInputMeta();
