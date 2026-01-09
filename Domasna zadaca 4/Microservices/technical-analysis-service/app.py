# ======================================================
# MICROSERVICE: TECHNICAL ANALYSIS SERVICE
# ======================================================

from fastapi import FastAPI
from Technical_refactored import TechnicalAnalysisPipeline

app = FastAPI(title="Technical Analysis Microservice")


@app.post("/run")
def run_technical_analysis():
    """
    MICROSERVICE ENDPOINT
    """
    pipeline = TechnicalAnalysisPipeline("../top_1000_crypto_data_final.csv")
    pipeline.run()

    return {
        "service": "Technical Analysis",
        "status": "completed",
        "outputs": ["daily_micro.csv", "weekly_micro.csv", "monthly_micro.csv"]
    }
