import numpy as np
from PIL import Image, ImageFilter
import io
import base64
import math
from scipy import ndimage


def preprocess_image(image_bytes: bytes, target_size=(256, 256)) -> np.ndarray:
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    img = img.resize(target_size, Image.LANCZOS)
    arr = np.array(img, dtype=np.float32) / 255.0
    return arr, img


def simulate_unet_segmentation(img_array: np.ndarray) -> np.ndarray:
    gray = 0.299 * img_array[:, :, 0] + 0.587 * img_array[:, :, 1] + 0.114 * img_array[:, :, 2]

    gray_smooth = ndimage.gaussian_filter(gray, sigma=2.0)

    mean_val = gray_smooth.mean()
    std_val = gray_smooth.std()

    edema_thresh = mean_val + 0.3 * std_val
    tumor_thresh = mean_val + 0.7 * std_val
    enhancing_thresh = mean_val + 1.1 * std_val

    mask = np.zeros(gray.shape, dtype=np.uint8)

    mask[gray_smooth > edema_thresh] = 1
    mask[gray_smooth > tumor_thresh] = 2
    mask[gray_smooth > enhancing_thresh] = 3

    for i in range(1, 4):
        region = (mask == i).astype(np.uint8)
        region = ndimage.binary_opening(region, iterations=2).astype(np.uint8)
        region = ndimage.binary_closing(region, iterations=2).astype(np.uint8)
        mask[mask == i] = 0
        mask[region == 1] = i

    return mask


def create_segmentation_image(mask: np.ndarray) -> Image.Image:
    color_map = {
        0: (15, 23, 42),
        1: (234, 179, 8),
        2: (239, 68, 68),
        3: (249, 115, 22),
    }

    h, w = mask.shape
    seg_rgb = np.zeros((h, w, 3), dtype=np.uint8)
    for label, color in color_map.items():
        seg_rgb[mask == label] = color

    return Image.fromarray(seg_rgb, mode="RGB")


def create_overlay_image(original_img: Image.Image, mask: np.ndarray, alpha=0.45) -> Image.Image:
    seg_img = create_segmentation_image(mask)
    original_arr = np.array(original_img.resize(seg_img.size), dtype=np.float32)
    seg_arr = np.array(seg_img, dtype=np.float32)

    non_bg = (mask > 0).astype(np.float32)[:, :, np.newaxis]
    overlay_arr = original_arr * (1 - non_bg * alpha) + seg_arr * non_bg * alpha
    overlay_arr = np.clip(overlay_arr, 0, 255).astype(np.uint8)

    return Image.fromarray(overlay_arr, mode="RGB")


def generate_gradcam(img_array: np.ndarray, mask: np.ndarray) -> np.ndarray:
    gray = 0.299 * img_array[:, :, 0] + 0.587 * img_array[:, :, 1] + 0.114 * img_array[:, :, 2]

    dy = ndimage.sobel(gray, axis=0)
    dx = ndimage.sobel(gray, axis=1)
    gradient_magnitude = np.sqrt(dx**2 + dy**2)

    tumor_mask = (mask > 0).astype(np.float32)
    weighted = gradient_magnitude * (1 + tumor_mask * 2.0)

    weighted = ndimage.gaussian_filter(weighted, sigma=8.0)

    min_val = weighted.min()
    max_val = weighted.max()
    if max_val > min_val:
        heatmap = (weighted - min_val) / (max_val - min_val)
    else:
        heatmap = np.zeros_like(weighted)

    return heatmap


def heatmap_to_image(heatmap: np.ndarray, original_img: Image.Image) -> Image.Image:
    h, w = heatmap.shape

    r = np.clip(heatmap * 2.0, 0, 1) * 255
    g = np.clip(1 - np.abs(heatmap * 2 - 1), 0, 1) * 200
    b = np.clip(1 - heatmap * 2.0, 0, 1) * 255

    heat_rgb = np.stack([r, g, b], axis=-1).astype(np.uint8)
    heat_img = Image.fromarray(heat_rgb, mode="RGB")

    orig_arr = np.array(original_img.resize((w, h)), dtype=np.float32)
    heat_arr = np.array(heat_img, dtype=np.float32)
    blend = orig_arr * 0.5 + heat_arr * 0.5
    blend = np.clip(blend, 0, 255).astype(np.uint8)

    return Image.fromarray(blend, mode="RGB")


def image_to_base64(img: Image.Image) -> str:
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    buf.seek(0)
    return base64.b64encode(buf.read()).decode("utf-8")


def compute_segment_stats(mask: np.ndarray) -> list:
    total = mask.size
    labels = [
        {"label": "Normal", "value": 0, "color": "#0f172a"},
        {"label": "Edema", "value": 1, "color": "#eab308"},
        {"label": "Tumor Core", "value": 2, "color": "#ef4444"},
        {"label": "Enhancing Tumor", "value": 3, "color": "#f97316"},
    ]
    results = []
    for item in labels:
        count = int(np.sum(mask == item["value"]))
        pct = round(count / total * 100, 1)
        results.append({
            "label": item["label"],
            "percentage": pct,
            "color": item["color"],
        })
    return results


def compute_confidence(mask: np.ndarray) -> float:
    tumor_pixels = int(np.sum(mask > 0))
    total = mask.size
    ratio = tumor_pixels / total
    if ratio < 0.01:
        return round(0.55 + ratio * 10, 2)
    return round(min(0.95, 0.70 + ratio * 0.8), 2)


def analyze_image(image_bytes: bytes) -> dict:
    img_array, original_img = preprocess_image(image_bytes)
    mask = simulate_unet_segmentation(img_array)

    seg_img = create_segmentation_image(mask)
    overlay_img = create_overlay_image(original_img, mask)
    heatmap = generate_gradcam(img_array, mask)
    gradcam_img = heatmap_to_image(heatmap, original_img)

    segments = compute_segment_stats(mask)
    confidence = compute_confidence(mask)
    tumor_detected = any(s["percentage"] > 0 for s in segments if s["label"] != "Normal")

    original_b64 = image_to_base64(original_img.resize((256, 256)))
    seg_b64 = image_to_base64(seg_img)
    overlay_b64 = image_to_base64(overlay_img)
    gradcam_b64 = image_to_base64(gradcam_img)

    return {
        "originalImage": original_b64,
        "segmentedImage": seg_b64,
        "overlayImage": overlay_b64,
        "gradcamImage": gradcam_b64,
        "segments": segments,
        "confidenceScore": confidence,
        "tumorDetected": tumor_detected,
    }
