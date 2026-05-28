"use strict";

// ============================================================
// Section 1: State and DOM references
// ============================================================

const $ = (selector) => document.querySelector(selector);
const dropArea = $("#dropArea");
const fileInput = $("#fileInput");
const qualityRange = $("#qualityRange");
const qualityValue = $("#qualityValue");
const resizeWidth = $("#resizeWidth");
const convertButton = $("#convertButton");
const progress = $("#progress");
const progressBar = $("#progressBar");
const progressText = $("#progressText");
const results = $("#results");
const resultsList = $("#resultsList");
const downloadAllButton = $("#downloadAllButton");

const preview = $("#preview");
const previewList = $("#previewList");

let selectedFiles = [];
let previewUrls = [];

// ============================================================
// Section 2: File input handling (drag & drop + button)
// ============================================================

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/gif", "image/bmp"];

function isValidImage(file) {
  return ALLOWED_TYPES.includes(file.type);
}

function showPreview(files) {
  previewUrls.forEach((url) => URL.revokeObjectURL(url));
  previewUrls = [];
  previewList.innerHTML = "";

  files.forEach((file) => {
    const url = URL.createObjectURL(file);
    previewUrls.push(url);

    const item = document.createElement("div");
    item.className = "preview__item";
    item.innerHTML = `
      <img class="preview__img" src="${url}" alt="${file.name}">
      <span class="preview__name">${file.name}</span>
    `;
    previewList.appendChild(item);
  });

  preview.hidden = false;
}

function handleFiles(files) {
  const valid = Array.from(files).filter(isValidImage);
  if (valid.length === 0) return;
  selectedFiles = valid;
  convertButton.disabled = false;
  dropArea.querySelector(".drop-area__text").textContent =
    `${valid.length}枚の画像を選択中`;
  dropArea.classList.add("has-files");
  showPreview(valid);
}

["dragenter", "dragover"].forEach((event) => {
  dropArea.addEventListener(event, (e) => {
    e.preventDefault();
    dropArea.classList.add("is-dragover");
  });
});

["dragleave", "drop"].forEach((event) => {
  dropArea.addEventListener(event, () => {
    dropArea.classList.remove("is-dragover");
  });
});

dropArea.addEventListener("drop", (e) => {
  e.preventDefault();
  handleFiles(e.dataTransfer.files);
});

dropArea.addEventListener("click", (e) => {
  if (e.target.closest(".drop-area__button")) return;
  fileInput.click();
});

fileInput.addEventListener("change", () => {
  handleFiles(fileInput.files);
});

// ============================================================
// Section 3: Quality slider
// ============================================================

qualityRange.addEventListener("input", () => {
  qualityValue.textContent = qualityRange.value;
});

// ============================================================
// Section 4: Core conversion functions
// ============================================================

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function convertToWebP(img, quality, maxWidth) {
  return new Promise((resolve) => {
    let width = img.naturalWidth;
    let height = img.naturalHeight;

    if (maxWidth && width > maxWidth) {
      height = Math.round((maxWidth / width) * height);
      width = maxWidth;
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, width, height);

    canvas.toBlob(
      (blob) => resolve(blob),
      "image/webp",
      quality / 100
    );
  });
}

// ============================================================
// Section 5: Format size utility
// ============================================================

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// ============================================================
// Section 6: Result card DOM generation
// ============================================================

function appendResultCard(result) {
  const reduction = (
    ((result.originalSize - result.convertedSize) / result.originalSize) *
    100
  ).toFixed(1);
  const isIncrease = result.convertedSize >= result.originalSize;

  const card = document.createElement("div");
  card.className = "result-card";
  card.innerHTML = `
    <img class="result-card__thumb" src="${result.thumbUrl}" alt="${result.name}">
    <div class="result-card__info">
      <div class="result-card__name">${result.name}</div>
      <div class="result-card__size">${formatSize(result.originalSize)} → ${formatSize(result.convertedSize)}</div>
      <div class="result-card__reduction ${isIncrease ? "is-increase" : ""}">
        ${isIncrease ? "+" : "-"}${Math.abs(reduction)}% ${isIncrease ? "増加" : "削減"}
      </div>
    </div>
    <button class="result-card__download" type="button" data-url="${result.url}" data-name="${result.name}">
      ダウンロード
    </button>
  `;
  resultsList.appendChild(card);
}

// ============================================================
// Section 7: Convert all function
// ============================================================

async function convertAll() {
  const quality = parseInt(qualityRange.value, 10);
  const maxWidth = resizeWidth.value ? parseInt(resizeWidth.value, 10) : null;

  convertButton.disabled = true;

  // Clean up previous results
  resultsList.querySelectorAll(".result-card__download").forEach((button) => {
    URL.revokeObjectURL(button.dataset.url);
  });

  resultsList.innerHTML = "";
  results.hidden = true;
  progress.hidden = false;

  for (let i = 0; i < selectedFiles.length; i++) {
    const file = selectedFiles[i];
    progressBar.style.setProperty(
      "--progress",
      `${((i + 1) / selectedFiles.length) * 100}%`
    );
    progressText.textContent = `変換中... ${i + 1} / ${selectedFiles.length}`;

    const img = await loadImage(file);
    const blob = await convertToWebP(img, quality, maxWidth);
    const webpName = file.name.replace(/\.[^.]+$/, ".webp");
    const url = URL.createObjectURL(blob);

    appendResultCard({
      name: webpName,
      originalSize: file.size,
      convertedSize: blob.size,
      url,
      thumbUrl: url,
    });
  }

  progress.hidden = true;
  results.hidden = false;
  convertButton.disabled = false;
}

convertButton.addEventListener("click", convertAll);

// ============================================================
// Section 8: Download functions
// ============================================================

function downloadFile(url, name) {
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
}

resultsList.addEventListener("click", (e) => {
  const button = e.target.closest(".result-card__download");
  if (!button) return;
  downloadFile(button.dataset.url, button.dataset.name);
});

downloadAllButton.addEventListener("click", () => {
  const buttons = resultsList.querySelectorAll(".result-card__download");
  buttons.forEach((button, i) => {
    setTimeout(() => {
      downloadFile(button.dataset.url, button.dataset.name);
    }, i * 200);
  });
});
