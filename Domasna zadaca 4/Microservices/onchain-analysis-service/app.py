# ======================================================
# MICROSERVICE: ON-CHAIN ANALYSIS SERVICE
# ======================================================

from fastapi import FastAPI
from OnChain_refactored import OnChainPipeline, DefaultCoinProcessor

app = FastAPI(title="On-Chain Analysis Microservice")


@app.post("/run")
def run_onchain_analysis():
    """
    MICROSERVICE ENDPOINT
    """
    pipeline = OnChainPipeline(DefaultCoinProcessor())
    pipeline.run()

    return {
        "service": "On-Chain Analysis",
        "status": "completed",
        "output": "on_chain_analysis_strat_micro.csv"
    }
