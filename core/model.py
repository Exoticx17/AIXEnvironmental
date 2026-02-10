import pandas as pd
import numpy as np
import tensorflow as tf
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
from tensorflow.keras.models import Model
from tensorflow.keras.layers import (
    Input,
    Dense,
    Dropout,
    BatchNormalization,
    Concatenate,
    Embedding,
    GlobalAveragePooling1D,
    TextVectorization,
    Normalization
)

# Adding text fields into csv and increasing csv data to 10,000

# Read csv file with pandas
df_csv = pd.read_csv("core/syntheticEnvData.csv")

# Split into X features based on column name 
X_features = df_csv[
    ["MoisturePresence", "ParticleDustLevel", "SurfaceContactLevel", 
     "LivingSystemStress", "InfrastructureInvolvement", "Concentration", 
     "AffectedAreaSize", "Reversibility", "LocationDescription", 
     "Observations", "SuspectedPollutant"]
]

# Split into first Y label and encode 
primary_sphere = df_csv["Sphere"]
sphere_onehot = pd.get_dummies(primary_sphere)

# Split into second Y label and encode 
primary_severity = df_csv["Severity"]
severity_onehot = pd.get_dummies(primary_severity)

# Get classes
sphere_classes = sphere_onehot.columns.tolist()
severity_classes = severity_onehot.columns.tolist()
print("Sphere Classes:", sphere_classes)
print("Severity Classes:", severity_classes)

# Split into train and test data with train_test_split() 
X_train, X_test, y_sphere_train, y_sphere_test, \
y_severity_train, y_severity_test = train_test_split(
    X_features,
    sphere_onehot,
    severity_onehot,
    test_size=0.2,
    random_state=42
)


# Create numeric data variable for future use
numeric_data = np.array(X_train[["MoisturePresence", "ParticleDustLevel", "SurfaceContactLevel", 
     "LivingSystemStress", "InfrastructureInvolvement", "Concentration", 
     "AffectedAreaSize", "Reversibility"]])

# Create string data variable for future use
string_data = tf.convert_to_tensor(
    X_train["LocationDescription"].astype(str) + " " +
    X_train["Observations"].astype(str) + " " +
    X_train["SuspectedPollutant"].astype(str),
    dtype=tf.string
)

# Define inputs 
input_numeric = Input(shape=(8,), dtype=tf.float32, name='numeric_input') 
input_string = Input(shape=(1,), dtype=tf.string, name='string_input') 

# Create normalizer to standardize numeric features to a mean of 0 and a standard deviation of 1 and then adapt numeric data to it 
normalizer = Normalization() 
normalizer.adapt(numeric_data) 

# Create normalization layer and pass input layer to it 
normalized_numeric = normalizer(input_numeric) 

# Create text vectorizer to convert strings into integer indices and adapt string data to it 
vectorizer = TextVectorization(output_mode="int", ngrams=1, max_tokens=10000, output_sequence_length=100) 
vectorizer.adapt(string_data)  

# Create text vectorizer layer and pass input layer to it 
vector_strings = vectorizer(input_string) 

# Create embedding layer to convert integer indices into fixed-size vectors(embeddings) and then pass in vectorizer layer 
embedded_strings = Embedding(input_dim=len(vectorizer.get_vocabulary()), output_dim=8)(vector_strings) 

# Add dropout layer to reduce overfitting
embedded_strings_drop = Dropout(0.3)(embedded_strings)

# Create global average pooling layer to average the sequence dimension and create a single vector 
pooled_strings = GlobalAveragePooling1D()(embedded_strings_drop) 

# Concatenate processed features into a single vector  
concatenated = Concatenate()([pooled_strings, normalized_numeric]) 

# Add batch normalization layer in order to stabilize and speed up training 
x = BatchNormalization()(concatenated) 

# Add dense layer with relu activation
x = Dense(128, activation="relu")(x) 

#  Add dense layer with relu activation
x = Dense(64, activation="relu")(x) 

# Add dropout layer to reduce overfitting 
x = Dropout(0.3)(x) 

# Add second dense layer with relu activation
x = Dense(64, activation="relu")(x) 

# Create output layers and pass in previous layers
sphere_out = Dense(5, activation="softmax", name="sphere")(x)
severity_out = Dense(4, activation="softmax", name="severity")(x)

# Define model with previous inputs and finalized output 
model = Model(inputs=[input_numeric, input_string], outputs=[sphere_out, severity_out]) 

# Compile model with proper metrics and adam optimizer 
model.compile(
    optimizer="adam",
    loss={
        "sphere": "categorical_crossentropy",
        "severity": "categorical_crossentropy"
    },
    metrics={
        "sphere": "accuracy",
        "severity": "accuracy"
    },
    loss_weights={
        "sphere": 1.0,
        "severity": 1.0
    }
)

# Train the model using the fit() method while passing in the training inputs and labels and storing the history in a variable for later analysis 
history = model.fit(
    {
        "numeric_input": numeric_data,
        "string_input": string_data
    },
    {
        "sphere": y_sphere_train,
        "severity": y_severity_train
    },
    epochs=50,
    batch_size=32,
    validation_split=0.2
)


# Use stored history variable and matplotlib to visualize accuracy during training 
plt.figure(figsize=(10,5))
plt.plot(history.history["sphere_accuracy"], label="Train Sphere Accuracy")
plt.plot(history.history["val_sphere_accuracy"], label="Val Sphere Accuracy")
plt.title("Sphere Classification Accuracy")
plt.xlabel("Epoch")
plt.ylabel("Accuracy")
plt.legend()
plt.show()

# Save model to chosen path for later use (shown here) 
model.save("C:/Users/ccoff/OneDrive/Chases Stuff/Core/AiMl/AIXEnvironmental/core/environmental_model.keras") 