import Cropper from "cropperjs";

const fileInput = document.getElementById("fileInput");
const sourceImg = document.getElementById("sourceImg");
const croppedImg = document.getElementById("croppedImg");

const cropBtn = document.getElementById("cropBtn");
const downloadBtn = document.getElementById("downloadBtn");

const outerFrame = document.getElementById("outerFrame");
const innerFrame = document.getElementById("innerFrame");

let cropper = null;
let croppedBlob = null;

function resetResult() {
  croppedBlob = null;
  croppedImg.src = "";
  croppedImg.style.display = "none";
  downloadBtn.disabled = true;

  outerFrame.style.display = "none";
  innerFrame.style.display = "none";
}

function initCropper() {
  if (cropper) cropper.destroy();

  cropper = new Cropper(sourceImg, {
    viewMode: 1,
    dragMode: "move",
    autoCropArea: 0.8,
    responsive: true,
    background: true
  });

  cropBtn.disabled = false;
}

resetResult();

fileInput.addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  // ✅ требование задания
  if (file.size > 300 * 1024) {
    alert("По условиям задания: исходное изображение должно быть до 300 КБ.");
    fileInput.value = "";
    return;
  }

  resetResult();
  cropBtn.disabled = true;

  const url = URL.createObjectURL(file);
  sourceImg.src = url;
  sourceImg.style.display = "block";

  // Надёжно: ждём загрузку картинки
  sourceImg.onload = initCropper;

  // на случай если уже загружена
  if (sourceImg.complete && sourceImg.naturalWidth > 0) {
    initCropper();
  }
});

cropBtn.addEventListener("click", () => {
  if (!cropper) return;

  const canvas = cropper.getCroppedCanvas({
    imageSmoothingEnabled: true,
    imageSmoothingQuality: "high",
  });

  if (!canvas) {
    alert("Не удалось обрезать изображение");
    return;
  }

  canvas.toBlob((blob) => {
    if (!blob) {
      alert("Не удалось создать файл обрезки");
      return;
    }

    croppedBlob = blob;

    const previewUrl = URL.createObjectURL(blob);
    croppedImg.src = previewUrl;
    croppedImg.style.display = "block";

    outerFrame.style.display = "inline-block";
    innerFrame.style.display = "inline-block";

    downloadBtn.disabled = false;
  }, "image/png");
});

downloadBtn.addEventListener("click", () => {
  if (!croppedBlob) return;

  const a = document.createElement("a");
  const url = URL.createObjectURL(croppedBlob);

  a.href = url;
  a.download = "obrezannoe.png";
  document.body.appendChild(a);
  a.click();
  a.remove();

  URL.revokeObjectURL(url);
});
