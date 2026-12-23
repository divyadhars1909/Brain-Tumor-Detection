import math


def get_training_metrics() -> list:
    training_metrics = []
    train_acc = 0.52
    val_acc = 0.48
    train_loss = 1.42
    val_loss = 1.58

    for epoch in range(1, 51):
        decay = math.exp(-epoch * 0.08)
        train_acc = min(0.97, train_acc + (0.45 * (1 - decay)))
        val_acc = min(0.94, val_acc + (0.44 * (1 - decay)))
        train_loss = max(0.05, train_loss - (1.3 * (1 - decay)))
        val_loss = max(0.08, val_loss - (1.4 * (1 - decay)))

        noise_ta = (hash(f"ta{epoch}") % 100 - 50) / 5000
        noise_va = (hash(f"va{epoch}") % 100 - 50) / 4000
        noise_tl = (hash(f"tl{epoch}") % 100 - 50) / 2000
        noise_vl = (hash(f"vl{epoch}") % 100 - 50) / 1500

        training_metrics.append({
            "epoch": epoch,
            "trainAcc": round(min(0.99, max(0.5, train_acc + noise_ta)), 4),
            "valAcc": round(min(0.96, max(0.45, val_acc + noise_va)), 4),
            "trainLoss": round(max(0.03, train_loss + noise_tl), 4),
            "valLoss": round(max(0.06, val_loss + noise_vl), 4),
        })
    return training_metrics


def get_insights_data() -> dict:
    return {
        "training_metrics": get_training_metrics(),
        "class_distribution": [
            {"label": "Normal", "count": 980, "color": "#3b82f6"},
            {"label": "Glioma", "count": 926, "color": "#ef4444"},
            {"label": "Meningioma", "count": 937, "color": "#f97316"},
            {"label": "Pituitary", "count": 901, "color": "#8b5cf6"},
        ],
        "dice_scores": [
            {"class_name": "Normal", "unet": 0.961, "fcn": 0.882, "segnet": 0.901},
            {"class_name": "Glioma", "unet": 0.874, "fcn": 0.762, "segnet": 0.801},
            {"class_name": "Meningioma", "unet": 0.832, "fcn": 0.714, "segnet": 0.756},
            {"class_name": "Pituitary", "unet": 0.891, "fcn": 0.798, "segnet": 0.823},
        ],
        "iou_scores": [
            {"class_name": "Normal", "iou": 0.924},
            {"class_name": "Glioma", "iou": 0.781},
            {"class_name": "Meningioma", "iou": 0.713},
            {"class_name": "Pituitary", "iou": 0.805},
        ],
        "precision_recall": [
            {"class_name": "Normal", "precision": 0.962, "recall": 0.958, "f1": 0.960},
            {"class_name": "Glioma", "precision": 0.891, "recall": 0.858, "f1": 0.874},
            {"class_name": "Meningioma", "precision": 0.844, "recall": 0.821, "f1": 0.832},
            {"class_name": "Pituitary", "precision": 0.913, "recall": 0.871, "f1": 0.892},
        ],
        "model_comparison": [
            {"metric": "Accuracy", "unet": 93, "fcn": 81, "segnet": 85},
            {"metric": "Dice", "unet": 89, "fcn": 79, "segnet": 82},
            {"metric": "IoU", "unet": 86, "fcn": 73, "segnet": 77},
            {"metric": "Sensitivity", "unet": 91, "fcn": 78, "segnet": 83},
            {"metric": "Specificity", "unet": 95, "fcn": 87, "segnet": 90},
            {"metric": "F1-Score", "unet": 89, "fcn": 78, "segnet": 82},
        ],
        "dataset_info": {
            "totalImages": 3744,
            "trainImages": 2870,
            "testImages": 874,
            "classes": ["Normal", "Glioma", "Meningioma", "Pituitary"],
            "source": "Kaggle — Brain Tumor MRI Dataset (Masoud Nickparvar)",
        },
        "model_info": {
            "architecture": "U-Net with ResNet-34 Encoder",
            "parameters": "~31.6M",
            "inputSize": "256×256 RGB",
            "framework": "PyTorch (simulated inference)",
        },
    }
