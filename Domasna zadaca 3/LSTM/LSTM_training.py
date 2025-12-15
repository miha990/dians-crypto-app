import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
from sklearn.metrics import mean_squared_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import MinMaxScaler
from keras.models import Sequential
from keras.layers import Dense, LSTM, Dropout
import seaborn as sns


df = pd.read_csv("top_1000_crypto_data_final.csv")


df.head()
df.isnull().sum()

symbol = "SOL"
coin = df[df["Symbol"] == symbol].copy(deep=True)


coin["Date"] = pd.to_datetime(coin["Date"])
coin = coin.sort_values("Date").reset_index(drop=True)
coin[["Date", "Open", "High", "Low", "Close", "Volume"]].head()

fig, ax = plt.subplots(2, 1, figsize=(10, 6), sharex=True)
ax[0].plot(coin["Date"], coin["Close"])
ax[0].set_title(f"{symbol} Close price over time")
ax[1].plot(coin["Date"], coin["Volume"], color="orange")
ax[1].set_title(f"{symbol} Volume over time")
plt.tight_layout()


features = coin[["Open", "High", "Low", "Close", "Volume"]].copy(deep=True)
target = coin[["Close"]].copy(deep=True)


feature_scaler = MinMaxScaler()
target_scaler = MinMaxScaler()
features_scaled = feature_scaler.fit_transform(features.values)
target_scaled = target_scaler.fit_transform(target.values)


lookback = 30

def create_sequences(X: np.ndarray, y: np.ndarray, window: int = 30):
    X_seq, y_seq = [], []
    for i in range(window, len(X)):
        X_seq.append(X[i-window:i])
        y_seq.append(y[i])
    return np.array(X_seq), np.array(y_seq)

X_seq, y_seq = create_sequences(features_scaled, target_scaled, window=lookback)
X_seq.shape, y_seq.shape


split_idx = int(len(X_seq) * 0.7)
train_X, val_X = X_seq[:split_idx], X_seq[split_idx:]
train_y, val_y = y_seq[:split_idx], y_seq[split_idx:]
train_X.shape, val_X.shape


model = Sequential([
    LSTM(64, return_sequences=True, input_shape=(lookback, features.shape[1])),
    Dropout(0.2),
    LSTM(64),
    Dropout(0.2),
    Dense(32, activation="relu"),
    Dense(1, activation="linear")

])

model.compile(
    loss="mse",
    optimizer="adam"
)

history = model.fit(
    train_X, train_y,
    validation_data=(val_X, val_y),
    epochs=20,
    batch_size=64
)

model.summary()

plt.figure(figsize=(8,4))
plt.plot(history.history["loss"], label="train_loss")
plt.plot(history.history["val_loss"], label="val_loss")
plt.title("Training and validation loss (MSE)")
plt.legend()
plt.show()


val_pred_scaled = model.predict(val_X)
val_pred = target_scaler.inverse_transform(val_pred_scaled)
val_true = target_scaler.inverse_transform(val_y)


def rmse(y_true, y_pred):
    return np.sqrt(mean_squared_error(y_true, y_pred))

def mape(y_true, y_pred):
    eps = 1e-8
    return np.mean(np.abs((y_true - y_pred) / (y_true + eps))) * 100

def r2(y_true, y_pred):
    return r2_score(y_true, y_pred)

rmse_val = rmse(val_true, val_pred)
mape_val = mape(val_true, val_pred)
r2_val = r2(val_true, val_pred)

print(f"Validation RMSE: {rmse_val:.4f}")
print(f"Validation MAPE: {mape_val:.2f}%")
print(f"Validation R-squared: {r2_val:.4f}")

plt.figure(figsize=(10,5))
plt.plot(val_true, label="Actual Close")
plt.plot(val_pred, label="Predicted Close")
plt.title(f"{symbol} Close: actual vs predicted (validation)")
plt.xlabel("Days")
plt.ylabel("Price")
plt.legend()
plt.show()

N = 7

last_window = features_scaled[-lookback:].copy()
future_preds_scaled = []

current_window = last_window.copy()
for _ in range(N):

    next_close_scaled = model.predict(current_window[np.newaxis, ...])[0, 0]
    future_preds_scaled.append(next_close_scaled)

    last_row = current_window[-1].copy()
    next_row = last_row.copy()
    next_row[3] = next_close_scaled

    current_window = np.vstack([current_window[1:], next_row])


future_preds = target_scaler.inverse_transform(np.array(future_preds_scaled).reshape(-1, 1)).flatten()


last_date = coin["Date"].iloc[-1]
future_dates = pd.date_range(last_date + pd.Timedelta(days=1), periods=N, freq="D")


future_df = pd.DataFrame({
    "Date": future_dates,
    "Predicted_Close": future_preds
})
future_df

plt.figure(figsize=(10,4))
plt.plot(coin["Date"].iloc[-100:], coin["Close"].iloc[-100:], label="Recent Actual Close")
plt.plot(future_df["Date"], future_df["Predicted_Close"], label="Forecasted Close", marker="o")
plt.title(f"{symbol} next {N} days forecast (Close)")
plt.xlabel("Date")
plt.ylabel("Price")
plt.legend()
plt.xticks(rotation=45)
plt.tight_layout()
plt.show()