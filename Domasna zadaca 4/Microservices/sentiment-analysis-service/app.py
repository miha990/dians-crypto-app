# ======================================================
# MICROSERVICE: SENTIMENT ANALYSIS SERVICE
# ======================================================

from fastapi import FastAPI
from Sentiment_refactored import SentimentPipeline, RSS_URLS, MAX_ARTICLES

app = FastAPI(title="Sentiment Analysis Microservice")


@app.post("/run")
def run_sentiment_analysis():
    """
    MICROSERVICE ENDPOINT
    """
    pipeline = SentimentPipeline(RSS_URLS, MAX_ARTICLES)
    pipeline.run("sentiment_strat_microservice.csv")

    return {
        "service": "Sentiment Analysis",
        "status": "completed",
        "output": "sentiment_strat_microservice.csv"
    }
