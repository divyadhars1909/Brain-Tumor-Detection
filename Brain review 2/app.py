import os
import sys
import uuid

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from flask import Flask, request, redirect, url_for, render_template, flash, jsonify
from model.processor import analyze_image
from model.utils import get_insights_data

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "brain-tumor-segmentation-key-2024")

UPLOAD_FOLDER = os.path.join("static", "uploads")
OUTPUT_FOLDER = os.path.join("static", "outputs")
ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "bmp", "tiff", "webp"}
MAX_FILE_SIZE = 10 * 1024 * 1024

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(OUTPUT_FOLDER, exist_ok=True)


def allowed_file(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


def is_valid_result_id(result_id: str) -> bool:
    """Validate that result_id is a strict UUID to prevent path traversal."""
    if not result_id:
        return False
    try:
        return str(uuid.UUID(result_id)) == result_id
    except ValueError:
        return False


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/analyze", methods=["POST"])
def analyze():
    if "image" not in request.files:
        flash("No image file provided.", "error")
        return redirect(url_for("index"))

    file = request.files["image"]
    if file.filename == "":
        flash("No file selected.", "error")
        return redirect(url_for("index"))

    if not allowed_file(file.filename):
        flash("Invalid file type. Please upload PNG, JPG, JPEG, BMP, TIFF, or WebP.", "error")
        return redirect(url_for("index"))

    image_bytes = file.read()
    if len(image_bytes) > MAX_FILE_SIZE:
        flash("File size exceeds the 10MB limit.", "error")
        return redirect(url_for("index"))

    result_id = str(uuid.uuid4())
    out_dir = os.path.join(OUTPUT_FOLDER, result_id)
    os.makedirs(out_dir, exist_ok=True)

    ext = file.filename.rsplit(".", 1)[1].lower()
    upload_path = os.path.join(UPLOAD_FOLDER, f"{result_id}.{ext}")
    with open(upload_path, "wb") as f:
        f.write(image_bytes)

    try:
        result = analyze_image(image_bytes)
    except Exception:
        flash("Could not process the uploaded image. Please upload a valid MRI image file.", "error")
        return redirect(url_for("index"))

    result["original_img"].save(os.path.join(out_dir, "original.png"))
    result["seg_img"].save(os.path.join(out_dir, "segmented.png"))
    result["overlay_img"].save(os.path.join(out_dir, "overlay.png"))
    result["gradcam_img"].save(os.path.join(out_dir, "gradcam.png"))

    return redirect(url_for("results", id=result_id,
                             confidence=result["confidence"],
                             tumor=int(result["tumor_detected"]),
                             segs=_encode_segments(result["segments"])))


def _encode_segments(segments: list) -> str:
    parts = []
    for s in segments:
        parts.append(f"{s['label']}:{s['percentage']}:{s['color']}")
    return "|".join(parts)


@app.route("/results")
def results():
    result_id = request.args.get("id", "")
    if not is_valid_result_id(result_id):
        flash("Result not found. Please upload a new image.", "error")
        return redirect(url_for("index"))

    try:
        confidence = float(request.args.get("confidence", 0))
    except ValueError:
        confidence = 0.0

    try:
        tumor_detected = bool(int(request.args.get("tumor", 0)))
    except ValueError:
        tumor_detected = False

    segs_raw = request.args.get("segs", "")

    segments = []
    if segs_raw:
        for part in segs_raw.split("|"):
            bits = part.split(":")
            if len(bits) == 3:
                try:
                    segments.append({
                        "label": bits[0],
                        "percentage": float(bits[1]),
                        "color": bits[2],
                    })
                except ValueError:
                    continue

    out_dir = os.path.join(OUTPUT_FOLDER, result_id)
    if not os.path.isdir(out_dir):
        flash("Result not found. Please upload a new image.", "error")
        return redirect(url_for("index"))

    images = {
        "original": f"outputs/{result_id}/original.png",
        "segmented": f"outputs/{result_id}/segmented.png",
        "overlay": f"outputs/{result_id}/overlay.png",
        "gradcam": f"outputs/{result_id}/gradcam.png",
    }

    return render_template("results.html",
                           images=images,
                           segments=segments,
                           confidence=confidence,
                           tumor_detected=tumor_detected,
                           result_id=result_id)


@app.route("/insights")
def insights():
    data = get_insights_data()
    return render_template("insights.html", data=data)


@app.route("/research")
def research():
    return render_template("research.html")


@app.route("/health")
def health():
    return jsonify({"status": "ok"}), 200


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)
