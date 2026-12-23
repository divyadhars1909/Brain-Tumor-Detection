# Brain Tumor MRI Segmentation using AI

## 📌 Project Overview

NeuroScan AI is an AI-based Brain Tumor MRI Segmentation system designed to analyze MRI images and identify tumor-related regions.

The system provides image preprocessing, tumor segmentation, visualization, and AI-based analysis through a web interface.

## 🎯 Objectives

- Detect tumor-related regions from MRI scans
- Segment different regions of the brain MRI
- Preprocess MRI images for analysis
- Visualize segmentation results
- Provide an easy-to-use web interface for MRI analysis

## 🧠 AI Approach

The project uses an AI-based segmentation approach inspired by the U-Net architecture.

The system performs pixel-level segmentation of MRI images into four classes:

1. Normal Tissue
2. Edema
3. Tumor Core
4. Enhancing Tumor

## ⚙️ Technologies Used

- Python
- Flask
- NumPy
- SciPy
- Pillow
- HTML
- CSS
- JavaScript

## 🏗️ System Architecture

The system consists of the following modules:

1. MRI Image Upload
2. Image Preprocessing
3. AI-based Segmentation
4. Tumor Region Visualization
5. Grad-CAM Heatmap
6. Result Analysis

## 📊 Features

### MRI Image Upload
Users can upload MRI images through the web interface.

### Image Preprocessing
The uploaded image is resized and normalized before segmentation.

### Tumor Segmentation
The system generates segmentation masks for different tumor-related regions.

### Visualization
The segmented regions are displayed using different colors for easier interpretation.

### Grad-CAM
A Grad-CAM based visualization is provided to highlight important regions used during analysis.

## 💻 Project Structure

```text
Brain-Tumor-Detection/
│
├── Brain review 2/
│   ├── model/
│   ├── scripts/
│   ├── static/
│   ├── templates/
│   ├── app.py
│   └── requirements.txt
│
├── Brain Tumor Data/
│   ├── Testing/
│   └── Training/
│
├── README.md
└── requirements.txt
```

## 📦 Dependencies

Core Python dependencies (see `requirements.txt`):

- `Flask`
- `numpy`
- `Pillow`
- `scipy`

## 🚀 Installation Instructions

```bash
# 1. Clone the repository
git clone https://github.com/divyadhars1909/Brain-Tumor-Detection.git
cd Brain-Tumor-Detection

# 2. Create and activate a virtual environment
python3 -m venv .venv
source .venv/bin/activate        # macOS / Linux
# .venv\Scripts\activate         # Windows

# 3. Install dependencies
pip install -r requirements.txt

# 4. Run the Flask web application
cd "Brain review 2"
python app.py
```

Open `http://localhost:5000` in your browser to use the web interface.

## 🗂️ Dataset Information

- **Dataset:** Brain Tumor MRI Dataset (Masoud Nickparvar) — [Kaggle](https://www.kaggle.com/datasets/masoudnickparvar/brain-tumor-mri-dataset)
- **Total Images:** 3,744 MRI scans (2,870 training · 874 testing)
- **Classes:** Normal, Glioma, Meningioma, Pituitary

*(Note: This project is intended for research and educational purposes only and is not a clinical diagnostic tool.)*

## 👤 Repository Maintainer & Attribution

This repository is independently maintained for ongoing development under **`divyadhars1909`**, based on the original project created by **Siddesh Sonawane**.

- **Current Maintainer:** **Divya Dharshini k** — GitHub: [https://github.com/divyadhars1909](https://github.com/divyadhars1909)
- **Original Project Creator:** **Siddesh Sonawane** — GitHub: [https://github.com/siddhesh8989](https://github.com/siddhesh8989)


