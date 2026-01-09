# ======================================================
# MICROSERVICE: LSTM ANALYSIS SERVICE
# Independent REST API microservice
# ======================================================

from fastapi import FastAPI
from LSTM_refactored import LSTMAnalysisPipeline

app = FastAPI(title="LSTM Analysis Microservice")


@app.post("/run")
def run_lstm_analysis():
    """
    MICROSERVICE ENDPOINT
    Executes LSTM pipeline WITHOUT changing logic
    """
    pipeline = LSTMAnalysisPipeline()
    metrics = pipeline.run()

    return {
        "service": "LSTM Analysis",
        "status": "completed",
        "metrics": metrics,
        "outputs": ["LSTM_output.csv", "LSTM_strat_micro.csv"]
    }
