# ==========================
# Vehicle Damage Detection
# Flask Backend
# ==========================

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS

from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing import image
from tensorflow.keras.applications.mobilenet_v2 import preprocess_input

import numpy as np
import os


# ==========================
# Create Flask Application
# ==========================
app = Flask(__name__)

# Maximum uploaded file size: 10 MB
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024

CORS(app)

# ==========================
# Load Trained Model
# ==========================

BASE_DIR = os.path.dirname(
    os.path.dirname(
        os.path.abspath(__file__)
    )
)

MODEL_PATH = os.path.join(
    BASE_DIR,
    "vehicle_damage_model.keras"
)

loaded_model = load_model(MODEL_PATH)


# ==========================
# Damage Classes
# ==========================

class_names = [
    "Minor Damage",
    "Moderate Damage",
    "Severe Damage"
]


# ==========================
# Allowed File Types
# ==========================

ALLOWED_EXTENSIONS = {
    "jpg",
    "jpeg",
    "png",
    "webp"
}


def allowed_file(filename):

    if "." not in filename:
        return False

    extension = filename.rsplit(
        ".",
        1
    )[1].lower()

    return extension in ALLOWED_EXTENSIONS


# ==========================
# Home Route
# ==========================

@app.route("/")
def home():

    return send_from_directory(
        os.path.join(
            BASE_DIR,
            "Frontend"
        ),
        "index.html"
    )


# ==========================
# Frontend Files
# ==========================

@app.route("/<path:filename>")
def frontend_files(filename):

    return send_from_directory(
        os.path.join(
            BASE_DIR,
            "Frontend"
        ),
        filename
    )


# ==========================
# Prediction Route
# ==========================

@app.route(
    "/predict",
    methods=["POST"]
)
def predict():

    # ==========================
    # Check Image Upload
    # ==========================

    if "image" not in request.files:

        return jsonify({
            "error": "No image uploaded."
        }), 400


    file = request.files["image"]


    # ==========================
    # Check Filename
    # ==========================

    if file.filename == "":

        return jsonify({
            "error": "No file selected."
        }), 400


    # ==========================
    # Check File Type
    # ==========================

    if not allowed_file(
        file.filename
    ):

        return jsonify({
            "error":
                "Invalid file type. "
                "Allowed formats: JPG, JPEG, PNG, WEBP."
        }), 400


    # ==========================
    # Temporary Image
    # ==========================

    temp_path = os.path.join(
        BASE_DIR,
        "temp_vehicle_image"
    )


    # Preserve original extension
    extension = file.filename.rsplit(
        ".",
        1
    )[1].lower()

    temp_path += "." + extension


    try:

        # ==========================
        # Save Image
        # ==========================

        file.save(temp_path)


        # ==========================
        # Load Image
        # ==========================

        img = image.load_img(
            temp_path,
            target_size=(224, 224)
        )


        # ==========================
        # Convert to NumPy
        # ==========================

        img_array = image.img_to_array(
            img
        )


        # ==========================
        # Add Batch Dimension
        # ==========================

        img_array = np.expand_dims(
            img_array,
            axis=0
        )


        # ==========================
        # MobileNetV2 Preprocessing
        # ==========================

        img_array = preprocess_input(
            img_array
        )


        # ==========================
        # Model Prediction
        # ==========================

        prediction = loaded_model.predict(
            img_array,
            verbose=0
        )


        # ==========================
        # Find Predicted Class
        # ==========================

        predicted_index = np.argmax(
            prediction[0]
        )

        predicted_class = class_names[
            predicted_index
        ]


        # ==========================
        # Confidence
        # ==========================

        confidence = (
            float(
                prediction[0][
                    predicted_index
                ]
            ) * 100
        )


        # ==========================
        # All Probabilities
        # ==========================

        probabilities = {

            class_names[i]:
                round(
                    float(
                        prediction[0][i]
                    ) * 100,
                    2
                )

            for i in range(
                len(class_names)
            )
        }


        # ==========================
        # Send JSON Response
        # ==========================

        return jsonify({

            "prediction":
                predicted_class,

            "confidence":
                round(
                    confidence,
                    2
                ),

            "probabilities":
                probabilities

        })


    except Exception as e:

        return jsonify({
            "error": str(e)
        }), 500


    finally:

        # ==========================
        # Delete Temporary Image
        # ==========================

        if os.path.exists(
            temp_path
        ):

            os.remove(
                temp_path
            )


# ==========================
# File Too Large Error
# ==========================

@app.errorhandler(413)
def file_too_large(error):

    return jsonify({
        "error":
            "File is too large. "
            "Maximum allowed size is 10 MB."
    }), 413


# ==========================
# Start Flask Server
# ==========================

if __name__ == "__main__":

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )