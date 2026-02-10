from flask import Flask, request, jsonify
from keras.models import load_model
import numpy as np
import tensorflow as tf
from flask_cors import CORS
import numpy as np
from numpy import argmax

app = Flask(__name__)
CORS(app)

# Load the model
model_path = "C:/Users/ccoff/OneDrive/Chases Stuff/Core/AiMl/AIXEnvironmental/core/environmental_model.keras"
model = load_model(model_path)

# API endpoint for text prediction
@app.route("/predict_env", methods=["POST"])
def predict_env():
    data = request.get_json()

    # Extract numeric inputs (must be 11 values)
    numeric_features = np.array([[
        data["MoisturePresence"],
        data["ParticleDustLevel"],
        data["SurfaceContactLevel"],
        data["LivingSystemStress"],
        data["InfrastructureInvolvement"],
        data["Concentration"],
        data["AffectedAreaSize"],
        data["Reversibility"]
    ]], dtype=np.float32)

    # Combine text exactly like training
    text = (
        data["LocationDescription"] + " " +
        data["Observations"] + " " +
        data["SuspectedPollutant"]
    )

    text_tensor = tf.convert_to_tensor([[text]])

    # Run prediction
    sphere_pred, severity_pred = model.predict(
        {
            "numeric_input": numeric_features,
            "string_input": text_tensor
        }
    )

    # Get class labels
    spheres = ['Anthrosphere', 'Atmosphere', 'Biosphere', 'Hydrosphere', 'Lithosphere']
    severities = ['Mild', 'Moderate', 'Safe', 'Severe']

    # Get predicted class and probabilities
    sphere_probs = sphere_pred[0].tolist()
    severity_probs = severity_pred[0].tolist()
    
    # Get index of highest probability
    sphere_index = argmax(sphere_probs)
    severity_index = argmax(severity_probs)

    # Plug in index to predicted class values
    sphere_value = spheres[sphere_index]
    severity_value = severities[severity_index]

    # Convert outputs to JSON
    response = {
        "sphere_probs": sphere_probs,
        "severity_probs": severity_probs,
        "sphere_value": sphere_value,
        "severity_value": severity_value
    }

    return jsonify(response)

if __name__ == "__main__":
    app.run(debug=True)