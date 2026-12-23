# Workspace

## Overview

Brain Tumor MRI Segmentation Web Application with Explainable AI (Grad-CAM).
Single Flask server — no React, no Node.js, no multi-service architecture.

## Stack

- **Backend**: Python 3.11 + Flask
- **Frontend**: Jinja2 HTML templates + vanilla CSS + vanilla JS
- **ML Pipeline**: Pillow, NumPy, SciPy (simulated U-Net)
- **Charts**: Chart.js (CDN, Insights page only)
- **Storage**: File-based (static/uploads, static/outputs)
- **No database**

## Structure

```text
/
├── app.py                  # Main Flask application (single entry point, port 5000)
├── model/
│   ├── __init__.py
│   ├── processor.py        # U-Net segmentation pipeline + Grad-CAM
│   └── utils.py            # Training metrics + insights data
├── templates/
│   ├── index.html          # Upload page (/)
│   ├── results.html        # Analysis results (/results)
│   └── insights.html       # Model insights & charts (/insights)
├── static/
│   ├── css/style.css       # Application styles
│   ├── js/main.js          # Upload drag-and-drop logic
│   ├── uploads/            # Temporary uploaded MRI images
│   └── outputs/            # Generated segmentation outputs (per result-id)
├── pyproject.toml          # Python dependencies
└── README.md               # Windows local setup guide
```

## Routes

- `GET /` → Upload page
- `POST /analyze` → Process image → redirect to /results
- `GET /results?id=...` → Show segmentation results
- `GET /insights` → ML metrics, dataset info, charts
- `GET /health` → Health check JSON

## ML Pipeline

1. Upload MRI image → preprocess (resize to 256×256, normalize)
2. Simulate U-Net segmentation using intensity thresholding + morphological operations
3. Generate 4-class mask (0=Normal, 1=Edema, 2=Tumor Core, 3=Enhancing Tumor)
4. Create color overlay (original + colored mask)
5. Apply simulated Grad-CAM (gradient magnitude × tumor mask + Gaussian blur)
6. Save all 4 images to static/outputs/<result-id>/
7. Redirect to /results with query params for segments + confidence

## Workflows

- **artifacts/brain-tumor-app: web**: `cd /home/runner/workspace && python app.py` (port 5000)

## Python Dependencies

- flask, pillow, numpy, scipy
