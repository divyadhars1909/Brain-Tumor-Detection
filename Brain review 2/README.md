# NeuroScan AI — Brain Tumor MRI Segmentation

A single-service Flask web application for AI-powered brain tumor MRI segmentation.
Upload a brain MRI image to get segmentation masks, overlay visualizations, and Grad-CAM heatmaps.

---

## Project Structure

```
/
├── app.py                  # Main Flask application (single entry point)
├── model/
│   ├── processor.py        # U-Net segmentation pipeline (image processing)
│   └── utils.py            # Training metrics and insights data
├── templates/
│   ├── index.html          # Upload page (/)
│   ├── results.html        # Analysis results (/results)
│   └── insights.html       # Model insights & charts (/insights)
├── static/
│   ├── css/style.css       # Application styles
│   ├── js/main.js          # Upload drag-and-drop logic
│   ├── uploads/            # Temporary uploaded images
│   └── outputs/            # Generated segmentation outputs
├── pyproject.toml          # Python dependencies
└── README.md
```

---

## Running Locally on Windows

### Prerequisites

- Python 3.11 or higher — download from [python.org](https://www.python.org/downloads/)
- pip (comes with Python)

### Step 1 — Clone or download the project

```bash
git clone https://github.com/divyadhars1909/Brain-Tumor-Detection.git
cd "Brain-Tumor-Detection/Brain review 2"
```

Or just download and extract the ZIP, then open a terminal in the project folder.

### Step 2 — Create a virtual environment

Open **Command Prompt** or **PowerShell** in the project folder:

```
python -m venv venv
venv\Scripts\activate
```

You should see `(venv)` in your prompt.

### Step 3 — Install dependencies

```
pip install flask numpy pillow scipy
```

### Step 4 — Run the application

```
python app.py
```

You will see output like:

```
 * Running on http://0.0.0.0:5000
```

### Step 5 — Open in your browser

Navigate to: [http://localhost:5000](http://localhost:5000)

---

## Routes

| Route | Description |
|---|---|
| `/` | Upload page — drag & drop or select an MRI image |
| `/analyze` | POST endpoint — processes the uploaded image |
| `/results` | Displays segmentation results, overlay, and Grad-CAM |
| `/insights` | Model architecture, training metrics, dataset charts |
| `/health` | Health check — returns `{"status": "ok"}` |

---

## Pipeline

1. User uploads a brain MRI image (PNG, JPG, JPEG, BMP, TIFF, WebP, max 10 MB)
2. Image is preprocessed to 256×256 RGB
3. Simulated U-Net segmentation assigns each pixel to one of 4 classes:
   - **Normal Tissue** (dark background)
   - **Edema** (yellow)
   - **Tumor Core** (red)
   - **Enhancing Tumor** (orange)
4. Segmentation mask, overlay, and Grad-CAM heatmap are saved to `static/outputs/`
5. Results page displays all four images with tissue distribution percentages

---

## Storage

- Uploaded images are saved temporarily to `static/uploads/`
- Processed outputs are saved to `static/outputs/<result-id>/`
- No database is used; all data is file-based

---

## Notes

- This tool is for **research and educational purposes only**
- It is **not a clinical diagnostic device**
- Inference is simulated (no actual trained model weights are required)
- Always consult a licensed medical professional for diagnosis

---

## Dependencies

| Package | Purpose |
|---|---|
| `flask` | Web framework |
| `numpy` | Array operations |
| `pillow` | Image loading and saving |
| `scipy` | Morphological operations (gaussian filter, binary opening/closing) |

---

## Dataset

**Brain Tumor MRI Dataset** by Masoud Nickparvar
[https://www.kaggle.com/datasets/masoudnickparvar/brain-tumor-mri-dataset](https://www.kaggle.com/datasets/masoudnickparvar/brain-tumor-mri-dataset)

- **3,744 total images** across 4 classes
- Training: 2,870 · Test: 874
- Classes: Normal, Glioma, Meningioma, Pituitary

---

## License

MIT — for educational and research purposes only. Not for clinical diagnostic use.
