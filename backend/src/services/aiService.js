const axios = require('axios');
const fs = require('fs');
const path = require('path');
const env = require('../config/env');

/**
 * AnnadataAI Python Microservice Communication Service
 * Handles server-to-server inference calls for leaf disease classification and severity calculation.
 */
class AIService {
  constructor() {
    this.baseUrl = env.PYTHON_INFERENCE_URL;
  }

  /**
   * Health check to confirm Python microservice availability
   */
  async checkHealth() {
    try {
      const response = await axios.get(`${this.baseUrl}/health`, { timeout: 3000 });
      return {
        online: true,
        data: response.data
      };
    } catch (err) {
      return {
        online: false,
        error: `Python AI service unreachable at ${this.baseUrl}: ${err.message}`
      };
    }
  }

  /**
   * Executes AI prediction by transmitting the image file path to Python service
   * @param {string} localImagePath Absolute or relative path to image on disk
   * @returns {Promise<Object>} Diagnosis and severity payload
   */
  async predictImage(localImagePath) {
    if (!fs.existsSync(localImagePath)) {
      throw new Error(`Image file not found on disk at: ${localImagePath}`);
    }

    try {
      const absolutePath = path.resolve(localImagePath);
      
      const response = await axios.post(
        `${this.baseUrl}/predict`,
        { image_path: absolutePath },
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 20000
        }
      );

      return response.data;
    } catch (err) {
      if (err.response) {
        throw new Error(
          `AI Inference service returned error ${err.response.status}: ${JSON.stringify(
            err.response.data
          )}`
        );
      } else if (err.request) {
        const connError = new Error(
          `Failed to connect to Python AI Inference service at ${this.baseUrl}. Please ensure python_service/app.py is running.`
        );
        connError.statusCode = 503;
        throw connError;
      } else {
        throw new Error(`Error preparing AI inference request: ${err.message}`);
      }
    }
  }
}

module.exports = new AIService();
