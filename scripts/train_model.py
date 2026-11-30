"""
AnnadataAI - Model Training, Checkpointing & Evaluation Engine
Author: Senior Deep Learning Engineer & Agricultural CV Specialist
"""

import os
import sys
import json
import time
from pathlib import Path
import numpy as np

# Suppress verbose TF logging & fix matplotlib config dir
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "2"
os.environ["TF_ENABLE_ONEDNN_OPTS"] = "0"
os.environ["MPLCONFIGDIR"] = str(Path(__file__).resolve().parent.parent / "dataset" / "metadata")

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

import tensorflow as tf
from tensorflow import keras
from keras import layers, regularizers

import config
from data_loader import get_annadata_datasets

MODEL_DIR = config.BASE_DIR / "models"
MODEL_DIR.mkdir(parents=True, exist_ok=True)
CHECKPOINT_PATH = MODEL_DIR / "best_annadata_model.keras"

def set_deterministic_seeds(seed=config.RANDOM_SEED):
    """Enforces reproducibility across Python, NumPy, and TensorFlow."""
    np.random.seed(seed)
    tf.random.set_seed(seed)
    keras.utils.set_random_seed(seed)
    print(f"[INFO] Deterministic seeds set to {seed}.")

def compute_class_weights(manifest_path):
    """
    Computes inverse frequency class weights to counteract class imbalance
    (e.g., Bacterial Spot at 2,237 vs Early Blight at 1,087).
    Formula: weight_c = total_samples / (num_classes * count_c)
    """
    import pandas as pd
    df = pd.read_csv(manifest_path)
    counts = df["class_id"].value_counts().to_dict()
    total = len(df)
    n_classes = len(counts)
    
    weights = {}
    print("[INFO] Computing training class weights:")
    for cid, cnt in sorted(counts.items()):
        w = total / (n_classes * cnt)
        weights[int(cid)] = float(w)
        cname = config.ID_TO_CLASS[int(cid)]
        print(f"  Class {cid} ({cname}): count={cnt}, weight={w:.4f}")
        
    return weights

def build_annadata_classifier(input_shape=config.INPUT_SHAPE, num_classes=config.NUM_CLASSES):
    """
    Builds a MobileNetV2 transfer learning model with a custom agricultural classification head.
    Architecture:
      MobileNetV2 Backbone (ImageNet weights)
      -> GlobalAveragePooling2D
      -> BatchNormalization
      -> Dense(128, ReLU, L2 Regularization)
      -> Dropout(0.3)
      -> Dense(num_classes, Softmax)
    """
    base_model = keras.applications.MobileNetV2(
        weights="imagenet",
        include_top=False,
        input_shape=input_shape
    )
    
    inputs = keras.Input(shape=input_shape, name="leaf_image_input")
    x = base_model(inputs, training=False)
    x = layers.GlobalAveragePooling2D(name="global_avg_pool")(x)
    x = layers.BatchNormalization(name="batch_norm")(x)
    x = layers.Dense(128, activation="relu", kernel_regularizer=regularizers.l2(1e-4), name="dense_features")(x)
    x = layers.Dropout(0.3, seed=config.RANDOM_SEED, name="dropout")(x)
    outputs = layers.Dense(num_classes, activation="softmax", dtype="float32", name="disease_prediction")(x)
    
    model = keras.Model(inputs=inputs, outputs=outputs, name="AnnadataAI_MobileNetV2")
    return model, base_model

def train_model():
    print("=== Starting AnnadataAI Disease Detection Model Training ===")
    start_time = time.time()
    set_deterministic_seeds(config.RANDOM_SEED)
    
    # 1. Load Datasets
    print("\n[STEP 1/6] Loading Training and Validation Datasets...")
    train_manifest = config.METADATA_DIR / "train_manifest.csv"
    val_manifest = config.METADATA_DIR / "validation_manifest.csv"
    
    (train_ds, n_train), (val_ds, n_val), _ = get_annadata_datasets(batch_size=config.BATCH_SIZE)
    print(f"[INFO] Loaded {n_train} training samples and {n_val} validation samples.")
    print("[INFO] Test set is strictly isolated from model training.")
    
    # 2. Compute Class Weights
    class_weights = compute_class_weights(train_manifest)
    
    # 3. Model Construction
    print("\n[STEP 2/6] Building MobileNetV2 Architecture & Replacing Classification Head...")
    model, base_model = build_annadata_classifier()
    model.summary(print_fn=lambda x: print(f"  {x}"))
    
    # 4. Stage 1: Feature Extraction / Head Warmup
    print("\n[STEP 3/6] Stage 1: Training Classification Head with Frozen Backbone (5 Epochs)...")
    base_model.trainable = False
    
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=1e-3),
        loss=keras.losses.SparseCategoricalCrossentropy(),
        metrics=["accuracy"]
    )
    
    history_stage1 = model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=5,
        class_weight=class_weights,
        verbose=1
    )
    
    # 5. Stage 2: Fine-Tuning Top Convolutional Layers
    print("\n[STEP 4/6] Stage 2: Fine-Tuning Top 30 Convolutional Layers (5 Epochs)...")
    base_model.trainable = True
    # Freeze all layers except top 30
    for layer in base_model.layers[:-30]:
        layer.trainable = False
        
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=1e-4),
        loss=keras.losses.SparseCategoricalCrossentropy(),
        metrics=["accuracy"]
    )
    
    callbacks = [
        keras.callbacks.EarlyStopping(
            monitor="val_loss",
            patience=3,
            restore_best_weights=True,
            verbose=1
        ),
        keras.callbacks.ReduceLROnPlateau(
            monitor="val_loss",
            factor=0.5,
            patience=2,
            min_lr=1e-6,
            verbose=1
        ),
        keras.callbacks.ModelCheckpoint(
            filepath=str(CHECKPOINT_PATH),
            monitor="val_accuracy",
            save_best_only=True,
            verbose=1
        )
    ]
    
    history_stage2 = model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=5,
        class_weight=class_weights,
        callbacks=callbacks,
        verbose=1
    )
    
    # 6. Merge Metrics
    total_history = {
        "loss": history_stage1.history["loss"] + history_stage2.history["loss"],
        "accuracy": history_stage1.history["accuracy"] + history_stage2.history["accuracy"],
        "val_loss": history_stage1.history["val_loss"] + history_stage2.history["val_loss"],
        "val_accuracy": history_stage1.history["val_accuracy"] + history_stage2.history["val_accuracy"]
    }
    
    # Final Validation Evaluation
    val_loss, val_acc = model.evaluate(val_ds, verbose=0)
    print(f"\n[EVALUATION] Final Best Validation Loss: {val_loss:.4f}, Accuracy: {val_acc:.4%}")
    
    # 7. Save Model Artifacts & Configurations
    print("\n[STEP 5/6] Saving Model Artifacts, Configuration & Training Logs...")
    
    # Save training logs
    logs_path = MODEL_DIR / "training_logs.json"
    with open(logs_path, "w", encoding="utf-8") as f:
        json.dump({
            "stage1_epochs": 5,
            "stage2_epochs": len(history_stage2.history["loss"]),
            "final_val_loss": float(val_loss),
            "final_val_accuracy": float(val_acc),
            "history": total_history
        }, f, indent=2)
    print(f"[SUCCESS] Wrote training metrics to {logs_path}")
    
    # Save model configuration
    config_path = MODEL_DIR / "model_config.json"
    with open(config_path, "w", encoding="utf-8") as f:
        json.dump({
            "model_name": "AnnadataAI_CropDiseaseClassifier",
            "architecture": "MobileNetV2",
            "pretrained_weights": "imagenet",
            "input_shape": list(config.INPUT_SHAPE),
            "num_classes": config.NUM_CLASSES,
            "class_names": list(config.CLASS_MAPPING.keys()),
            "class_mapping": config.CLASS_MAPPING,
            "id_to_class": config.ID_TO_CLASS,
            "normalization": {
                "method": "mobilenet_v2",
                "formula": "(x / 127.5) - 1.0",
                "pixel_range": [-1.0, 1.0]
            },
            "training_parameters": {
                "optimizer": "Adam",
                "stage1_lr": 1e-3,
                "stage2_lr": 1e-4,
                "batch_size": config.BATCH_SIZE,
                "random_seed": config.RANDOM_SEED,
                "class_weights": class_weights
            },
            "performance": {
                "validation_loss": float(val_loss),
                "validation_accuracy": float(val_acc)
            }
        }, f, indent=2)
    print(f"[SUCCESS] Wrote inference model config to {config_path}")
    
    # Save native keras format checkpoint
    model.save(CHECKPOINT_PATH)
    print(f"[SUCCESS] Saved best model checkpoint to {CHECKPOINT_PATH}")
    
    # 8. Generate Visual Graphs
    print("\n[STEP 6/6] Generating Training & Validation Performance Graphs...")
    generate_training_graphs(total_history, split_epoch=5)
    
    elapsed = time.time() - start_time
    print(f"\n[COMPLETE] Model training and evaluation finished in {elapsed/60:.2f} minutes.")
    return total_history, val_loss, val_acc

def generate_training_graphs(history, split_epoch=5):
    """Plots Training vs Validation Loss and Accuracy with transition boundary."""
    epochs_range = range(1, len(history["loss"]) + 1)
    
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(14, 5))
    
    # Subplot 1: Loss
    ax1.plot(epochs_range, history["loss"], label="Training Loss", color="#1565C0", lw=2, marker='o')
    ax1.plot(epochs_range, history["val_loss"], label="Validation Loss", color="#D32F2F", lw=2, marker='s')
    ax1.axvline(x=split_epoch + 0.5, color="gray", linestyle="--", alpha=0.7, label="Fine-Tuning Start")
    ax1.set_title("AnnadataAI - Training vs. Validation Loss", fontsize=12, fontweight="bold")
    ax1.set_xlabel("Epoch", fontsize=11)
    ax1.set_ylabel("Cross-Entropy Loss", fontsize=11)
    ax1.grid(True, linestyle="--", alpha=0.5)
    ax1.legend(fontsize=10)
    
    # Subplot 2: Accuracy
    ax2.plot(epochs_range, history["accuracy"], label="Training Accuracy", color="#2E7D32", lw=2, marker='o')
    ax2.plot(epochs_range, history["val_accuracy"], label="Validation Accuracy", color="#F57C00", lw=2, marker='s')
    ax2.axvline(x=split_epoch + 0.5, color="gray", linestyle="--", alpha=0.7, label="Fine-Tuning Start")
    ax2.set_title("AnnadataAI - Training vs. Validation Accuracy", fontsize=12, fontweight="bold")
    ax2.set_xlabel("Epoch", fontsize=11)
    ax2.set_ylabel("Accuracy", fontsize=11)
    ax2.grid(True, linestyle="--", alpha=0.5)
    ax2.legend(fontsize=10)
    
    plt.tight_layout()
    chart_path = config.VIZ_DIR / "training_history.png"
    plt.savefig(chart_path, dpi=200)
    plt.close()
    print(f"[SUCCESS] Saved training graphs to {chart_path}")

if __name__ == "__main__":
    train_model()
