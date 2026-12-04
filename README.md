<<<<<<< HEAD
<<<<<<< HEAD
# AnnadataAI

AnnadataAI is a crop-health support application with a web frontend, a Node.js/Express API, and a Python image-inference service. The included model analyzes tomato leaf images for disease classification and estimates disease severity.

## Features

- Leaf-image upload and disease diagnosis
- Severity assessment with visual overlays
- Farmer accounts, crop and diagnosis history, and recovery tracking
- Treatment guidance, expert review, weather, notifications, and chatbot API areas
- Dataset preparation, model training, evaluation, and reporting scripts

The model is configured for four tomato classes: bacterial spot, early blight, healthy, and late blight. Diagnosis results are decision-support information and should not replace advice from a qualified agricultural expert.

## Project layout

```text
backend/        Express API, MongoDB integration, and backend tests
frontend/       Static web application
python_service/ FastAPI inference service
models/         Trained model and model configuration
scripts/        Dataset, preprocessing, training, and evaluation utilities
dataset/        Dataset files, metadata, reports, and visualizations
docs/           Project reports
```

## Requirements

- Node.js and npm
- MongoDB (the backend expects a MongoDB connection string)
- Python with the packages used by the inference service: FastAPI, Uvicorn, TensorFlow, NumPy, OpenCV, and Pillow

There is currently no Python dependency manifest in the repository. Install those packages in your Python environment before starting the inference service.

## Run locally

1. Configure the backend environment in `backend/.env`:

   ```dotenv
   MONGO_URI=mongodb://127.0.0.1:27017/annadataai
   JWT_SECRET=replace-with-a-long-random-secret
   PORT=5000
   PYTHON_INFERENCE_URL=http://127.0.0.1:5001
   ```

   `MONGO_URI` is required. `PORT` defaults to `5000` and `PYTHON_INFERENCE_URL` defaults to `http://127.0.0.1:5001`. Keep real credentials and secrets out of source control.

2. In a terminal at the project root, start the Python inference service:

   ```powershell
   python -m uvicorn python_service.app:app --host 127.0.0.1 --port 5001
   ```

3. In another terminal, install backend dependencies and start the API:

   ```powershell
   cd backend
   npm install
   npm start
   ```

4. Open [http://localhost:5000](http://localhost:5000). The API health endpoint is [http://localhost:5000/api/health](http://localhost:5000/api/health), and the Python service health endpoint is [http://127.0.0.1:5001/health](http://127.0.0.1:5001/health).

The Python service loads the model from `models/best_annadata_model.keras` when it starts. Run both services on the same machine for the configured image-path handoff to work.

## Tests

Run the backend test script from the `backend` directory:

```powershell
npm test
```

## M1. Project Setup & Data Strategy

Task Name                        Description
Project Requirement Analysis    Analyze crop disease detection requirements
System Architecture Design      Design frontend, backend and Python AI architecture
Technology Stack Setup          Configure React/Frontend, Node.js, Express, Python and MongoDB as applicable
Dataset Collection              Collect tomato leaf disease image dataset
Dataset Organization            Organize dataset into four disease categories
Environment Configuration       Configure project environment and dependencies

## M2. Model Development & Prompt Engineering

Task Name                          Description
Dataset Preprocessing          Prepare and preprocess tomato leaf images
CNN Model Development          Develop CNN-based image classification model
Disease Classification         Train model for four tomato classes
Model Training                 Train and save the AnnadataAI model
Severity Detection             Estimate disease severity from leaf images
Visual Overlay Generation      Generate visual overlays for severity assessment
Model Evaluation               Evaluate model performance and generate reports

Four classes:

1. Bacterial Spot
2. Early Blight
3. Healthy
4. Late Blight

## M3. AI Application Development & API Integration

Task Name                     Description
Frontend Development       Develop farmer-friendly web interface
Backend API Development    Develop Node.js and Express APIs
Database Integration       Integrate MongoDB for application data
Python Inference Service   Develop FastAPI image inference service
Model API Integration      Connect trained model with backend
Image Upload Feature       Implement tomato leaf image upload
Farmer Account Management  Implement farmer account functionality
Diagnosis History          Store and display previous diagnoses
Recovery Tracking          Implement crop recovery tracking
Additional API Features    Develop treatment, expert review, weather and chatbot API areas

## M4. Deployment, Evaluation & Auditing

Task Name                         Description
Backend Testing            Execute backend test cases
API Integration            Testing Test communication between backend and Python service
Model Performance Testing  Evaluate disease classification results
Application Testing        Test image upload and diagnosis workflow
Bug Fixing                 Identify and resolve application errors
System Integration         Verify complete frontend, backend and AI integration
Deployment Preparation     Prepare application for deployment
Final Documentation        Prepare technical documentation and reports
=======
# Demo Repo
This repository was created using Python.
>>>>>>> origin/main
=======
# Demo Repo
This repository was created using Python.
>>>>>>> d99981e1d9a64645d76dbc36558471100c59ae17
