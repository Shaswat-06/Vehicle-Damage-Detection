// ==========================
// Vehicle Damage Detection
// Frontend JavaScript
// ==========================


// ==========================
// Get HTML Elements
// ==========================

const imageInput =
    document.getElementById("imageInput");

const preview =
    document.getElementById("preview");

const predictButton =
    document.getElementById("predictButton");

const result =
    document.getElementById("result");

const confidence =
    document.getElementById("confidence");

const confidenceMessage =
    document.getElementById("confidenceMessage");

const minorProbability =
    document.getElementById("minorProbability");

const moderateProbability =
    document.getElementById("moderateProbability");

const severeProbability =
    document.getElementById("severeProbability");

const minorBar =
    document.getElementById("minorBar");

const moderateBar =
    document.getElementById("moderateBar");

const severeBar =
    document.getElementById("severeBar");

const historyList =
    document.getElementById("historyList");


// ==========================
// File Validation
// ==========================

function validateImage(file) {

    // Allowed image types
const allowedTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp"
];
    // Check file type
    if (!allowedTypes.includes(file.type)) {

        alert(
            "Invalid file type.\n\n" +
           "Please upload a JPG, JPEG, PNG, or WEBP image."
        );

        return false;
    }


    // Maximum file size: 10 MB
    const maxSize =
        10 * 1024 * 1024;


    if (file.size > maxSize) {

        alert(
            "File is too large.\n\n" +
            "Maximum allowed size is 10 MB."
        );

        return false;
    }


    return true;
}


// ==========================
// Image Preview
// ==========================

imageInput.addEventListener(
    "change",
    function () {

        const file =
            imageInput.files[0];


        if (!file) {
            return;
        }


        // Validate image
        if (!validateImage(file)) {

            // Clear invalid selection
            imageInput.value = "";

            preview.src = "";

            preview.style.display =
                "none";

            return;
        }


        // Show selected image
        preview.src =
            URL.createObjectURL(file);

        preview.style.display =
            "block";


        // Reset prediction
        result.textContent =
            "Ready for prediction";

        result.className = "";


        // Reset confidence
        confidence.textContent = "";

        confidenceMessage.textContent = "";

        confidenceMessage.className = "";


        // Reset probabilities
        minorProbability.textContent =
            "0%";

        moderateProbability.textContent =
            "0%";

        severeProbability.textContent =
            "0%";


        // Reset probability bars
        minorBar.style.width =
            "0%";

        moderateBar.style.width =
            "0%";

        severeBar.style.width =
            "0%";

    }
);


// ==========================
// Add Prediction to History
// ==========================

function addToHistory(
    prediction,
    confidenceValue
) {

    const noHistory =
        historyList.querySelector(
            ".no-history"
        );

    if (noHistory) {
        noHistory.remove();
    }


    const historyItem =
        document.createElement("div");

    historyItem.className =
        "history-item";


    const predictionText =
        document.createElement("span");

    predictionText.className =
        "history-prediction";

    predictionText.textContent =
        prediction;


    const confidenceText =
        document.createElement("span");

    confidenceText.className =
        "history-confidence";

    confidenceText.textContent =
        confidenceValue + "%";


    historyItem.appendChild(
        predictionText
    );

    historyItem.appendChild(
        confidenceText
    );


    historyList.prepend(
        historyItem
    );

}


// ==========================
// Confidence Message
// ==========================

function showConfidenceMessage(
    confidenceValue
) {

    confidenceMessage.textContent =
        "";

    confidenceMessage.className =
        "";


    if (confidenceValue >= 80) {

        confidenceMessage.textContent =
            "✓ High confidence prediction";

        confidenceMessage.className =
            "confidence-high";

    }

    else if (confidenceValue >= 60) {

        confidenceMessage.textContent =
            "⚠ Moderate confidence prediction";

        confidenceMessage.className =
            "confidence-medium";

    }

    else {

        confidenceMessage.textContent =
            "⚠ Low confidence — manual verification recommended";

        confidenceMessage.className =
            "confidence-low";

    }

}


// ==========================
// Predict Damage
// ==========================

predictButton.addEventListener(
    "click",
    async function () {

        const file =
            imageInput.files[0];


        // Check whether image exists
        if (!file) {

            alert(
                "Please select a vehicle image first."
            );

            return;
        }


        // Validate again before sending
        if (!validateImage(file)) {

            return;
        }


        // Disable button
        predictButton.disabled =
            true;

        predictButton.textContent =
            "Analyzing...";


        // Loading message
        result.textContent =
            "Analyzing vehicle damage...";

        result.className = "";

        confidence.textContent =
            "Please wait...";

        confidenceMessage.textContent =
            "";

        confidenceMessage.className =
            "";


        try {

            // ==========================
            // Create Form Data
            // ==========================

            const formData =
                new FormData();

            formData.append(
                "image",
                file
            );


            // ==========================
            // Send Image to Flask
            // ==========================

            const response =
                await fetch(
                    "/predict",
                    {
                        method: "POST",
                        body: formData
                    }
                );


            const data =
                await response.json();


            // Check backend error
            if (!response.ok) {

                throw new Error(
                    data.error ||
                    "Prediction failed"
                );

            }


            // ==========================
            // Display Prediction
            // ==========================

            result.textContent =
                "Predicted Damage: " +
                data.prediction;


            // ==========================
            // Prediction Color
            // ==========================

            if (
                data.prediction ===
                "Minor Damage"
            ) {

                result.className =
                    "result-minor";

            }

            else if (
                data.prediction ===
                "Moderate Damage"
            ) {

                result.className =
                    "result-moderate";

            }

            else if (
                data.prediction ===
                "Severe Damage"
            ) {

                result.className =
                    "result-severe";

            }


            // ==========================
            // Display Confidence
            // ==========================

            confidence.textContent =
                "Confidence: " +
                data.confidence +
                "%";


            // ==========================
            // Confidence Warning
            // ==========================

            showConfidenceMessage(
                Number(data.confidence)
            );


            // ==========================
            // Display Probabilities
            // ==========================

            if (data.probabilities) {

                const minor =
                    data.probabilities[
                        "Minor Damage"
                    ];

                const moderate =
                    data.probabilities[
                        "Moderate Damage"
                    ];

                const severe =
                    data.probabilities[
                        "Severe Damage"
                    ];


                minorProbability.textContent =
                    minor + "%";

                moderateProbability.textContent =
                    moderate + "%";

                severeProbability.textContent =
                    severe + "%";


                minorBar.style.width =
                    minor + "%";

                moderateBar.style.width =
                    moderate + "%";

                severeBar.style.width =
                    severe + "%";

            }


            // ==========================
            // Add to History
            // ==========================

            addToHistory(
                data.prediction,
                data.confidence
            );

        }


        catch (error) {

            console.error(error);


            result.textContent =
                "Prediction Error";

            result.className = "";

            confidence.textContent =
                error.message;

            confidenceMessage.textContent =
                "";

            confidenceMessage.className =
                "";


            minorBar.style.width =
                "0%";

            moderateBar.style.width =
                "0%";

            severeBar.style.width =
                "0%";

        }


        finally {

            predictButton.disabled =
                false;

            predictButton.textContent =
                "Predict Damage";

        }

    }
);