# Credit Risk Prediction

A machine learning project for predicting whether a borrower is likely to default on a loan.

The project compares Logistic Regression and XGBoost models and focuses on handling class imbalance, evaluating the model using classification metrics, optimizing the prediction threshold, and calibrating predicted probabilities.

## Project Overview

In credit risk, simply predicting the correct class is not enough. Missing a borrower who is actually going to default can be more costly than incorrectly flagging a borrower who would have repaid.

Because of this, the project looks beyond accuracy and evaluates the model using:

- ROC-AUC
- Precision
- Recall
- F1-score
- Confusion Matrix

The final model is also calibrated and uses a selected classification threshold instead of automatically assuming a threshold of 0.5.

## Workflow

The overall workflow was:

1. Load and inspect the dataset
2. Clean and validate the data
3. Separate features and target
4. Split the data into training, validation, and test sets using stratification
5. Handle missing values through preprocessing
6. Build separate preprocessing pipelines for numerical and categorical features
7. Train Logistic Regression as a baseline
8. Train XGBoost to capture nonlinear relationships
9. Evaluate both models
10. Handle class imbalance using class weighting
11. Tune the XGBoost model using randomized cross-validation
12. Evaluate performance using ROC-AUC, precision, recall, F1-score, and the confusion matrix
13. Optimize the classification threshold using validation data
14. Calibrate the model's predicted probabilities
15. Select the final threshold using the calibrated validation probabilities
16. Evaluate the final model once on the untouched test set
17. Analyze false positives and false negatives
18. Save the trained model and selected threshold
19. Deploy the model using FastAPI

## Models

### Logistic Regression

Logistic Regression was used as the baseline model.

It provides a simple and interpretable benchmark for the problem and helps determine whether a more complex model actually improves performance.

### XGBoost

XGBoost was used as the main nonlinear model.

It is well suited to structured/tabular data and can capture nonlinear relationships and interactions between features that Logistic Regression may not capture.

## Model Evaluation

### ROC-AUC

ROC-AUC measures how well the model separates defaulters from non-defaulters across different classification thresholds.

The model achieved an ROC-AUC of approximately **0.87**.

This indicates good discriminatory ability, but it should not be interpreted as 87% accuracy.

### Precision

Precision answers:

> Of the borrowers predicted as defaulters, how many actually defaulted?

High precision means fewer false positives.

### Recall

Recall answers:

> Of all the borrowers who actually defaulted, how many did the model identify?

Recall is particularly important in credit risk because a false negative means a borrower who actually defaults was classified as safe.

### F1-Score

F1-score combines precision and recall into a single metric and is useful when both types of errors matter.

### Confusion Matrix

The confusion matrix breaks predictions into:

- True Positive: correctly identified defaulter
- True Negative: correctly identified non-defaulter
- False Positive: non-defaulter predicted as defaulter
- False Negative: defaulter predicted as non-defaulter

## Cross-Validation

Cross-validation was used during XGBoost tuning rather than relying on a single validation split.

The training data was divided into multiple folds. The model was trained on some folds and validated on the remaining fold, repeating the process so that each fold was used for validation.

The resulting scores were averaged to get a more stable estimate of model performance during tuning.

The test set was kept separate and was not used for model selection.

## Class Imbalance

Credit-risk datasets can contain substantially more non-default cases than default cases.

Instead of relying on accuracy, the project uses precision, recall, F1-score and ROC-AUC to get a better view of model performance.

Class weighting was also used to give more importance to the minority class during training.

## Threshold Optimization

A model does not directly output "default" or "no default". It first produces a probability.

For example:

```text
Borrower A → 0.82
Borrower B → 0.61
Borrower C → 0.37
Borrower D → 0.18
```

A threshold is then used to convert these probabilities into predictions.

The usual threshold of 0.50 is not necessarily the best choice for a credit-risk problem.

The project evaluates different thresholds on the validation set and selects a threshold based on the desired precision/recall trade-off.

Lowering the threshold generally catches more actual defaulters, increasing recall, but it can also increase false positives.

## Probability Calibration

A model can have good ranking performance while its predicted probabilities are poorly calibrated.

For example, if a model repeatedly predicts probabilities around 0.80, those predictions should represent roughly an 80% likelihood of the positive outcome for the model to be well calibrated.

Sigmoid calibration was applied to improve the reliability of the predicted probabilities.

The classification threshold was then selected using the calibrated validation probabilities.

## Model Interpretability

SHAP was used to understand how individual features influence model predictions.

This helps answer questions such as:

- Which features have the largest impact on predictions?
- Which features push a prediction toward default?
- Which features push a prediction toward non-default?

SHAP values describe the contribution of a feature to a prediction rather than simply labeling a feature as "good" or "bad".

## Final Evaluation

The test set was kept untouched during model development.

After preprocessing, model selection, hyperparameter tuning, calibration and threshold selection were completed, the final model was evaluated on the test set.

This provides a more realistic estimate of how the final pipeline performs on unseen data.

## Deployment

The trained model and selected classification threshold were serialized and saved.

The project includes a FastAPI application that loads these files and uses them to generate predictions for new borrowers.

The prediction flow is:

```text
Input borrower data
        ↓
Preprocessing
        ↓
Trained XGBoost model
        ↓
Default probability
        ↓
Selected threshold
        ↓
Default / No Default
```

## Project Structure

```text
credit-risk/
│
├── main.py
├── credit_risk_model.pkl
├── best_threshold.pkl
├── static/
│
├── notebooks/
│   └── credit_risk_analysis.ipynb
│
├── requirements.txt
└── README.md
```

## Running the Project

Clone the repository and install the required dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI application:

```bash
uvicorn main:app --reload
```

The API can then be accessed locally through the FastAPI interface.

## Key Takeaways

This project was mainly about building the complete machine learning workflow rather than only training a classifier.

The main areas covered were:

- Binary classification
- Data preprocessing
- Handling missing values
- Class imbalance
- Logistic Regression
- XGBoost
- Cross-validation
- Hyperparameter tuning
- ROC-AUC
- Precision and recall
- Threshold optimization
- Probability calibration
- SHAP interpretability
- Model serialization
- FastAPI deployment
