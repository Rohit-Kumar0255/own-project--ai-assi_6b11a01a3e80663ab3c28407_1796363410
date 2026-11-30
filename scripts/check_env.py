import sys

packages = [
    "tensorflow",
    "keras",
    "torch",
    "torchvision",
    "numpy",
    "pandas",
    "matplotlib",
    "PIL",
    "sklearn",
    "cv2"
]

print("=== Python Environment Inspection ===")
print("Python Executable:", sys.executable)
print("Python Version:", sys.version)

for pkg in packages:
    try:
        mod = __import__(pkg)
        ver = getattr(mod, "__version__", "Installed")
        print(f"  [FOUND] {pkg}: {ver}")
    except ImportError:
        print(f"  [MISSING] {pkg}")
