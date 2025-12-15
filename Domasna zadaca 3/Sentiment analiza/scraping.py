import requests
import pandas as pd
import nltk
from nltk.sentiment import SentimentIntensityAnalyzer
from datetime import datetime
from transformers import AutoTokenizer, AutoModelForSequenceClassification
import torch
import numpy as np
from tqdm import tqdm
import time
import feedparser


MAX_ARTICLES = 500

RSS_URLS = [
    "https://news.google.com/rss/search?q=bitcoin&hl=en-US&gl=US&ceid=US:en",
    "https://news.google.com/rss/search?q=btc+price&hl=en-US&gl=US&ceid=US:en",
    "https://news.google.com/rss/search?q=ethereum&hl=en-US&gl=US&ceid=US:en",
    "https://news.google.com/rss/search?q=eth+price&hl=en-US&gl=US&ceid=US:en",
    "https://news.google.com/rss/search?q=crypto+market&hl=en-US&gl=US&ceid=US:en"
]

articles = []

for rss_url in RSS_URLS:
    feed = feedparser.parse(rss_url)

    for entry in feed.entries:
        articles.append({
            "title": entry.title if hasattr(entry, "title") else "",
            "description": entry.summary if hasattr(entry, "summary") else "",
            "url": entry.link if hasattr(entry, "link") else "",
            "publishedAt": entry.published if hasattr(entry, "published") else None
        })

        if len(articles) >= MAX_ARTICLES:
            break

    if len(articles) >= MAX_ARTICLES:
        break

print(f"Fetched TOTAL {len(articles)} articles")


nltk.download("vader_lexicon")
sia = SentimentIntensityAnalyzer()

tokenizer = AutoTokenizer.from_pretrained("yiyanghkust/finbert-tone")
model = AutoModelForSequenceClassification.from_pretrained("yiyanghkust/finbert-tone")

def finbert_sentiment(text):
    inputs = tokenizer(text, return_tensors="pt", truncation=True, padding=True)
    outputs = model(**inputs)
    probs = torch.nn.functional.softmax(outputs.logits, dim=-1).detach().numpy()[0]
    label = ["positive", "neutral", "negative"][np.argmax(probs)]
    confidence = np.max(probs)
    return label, confidence

records = []

for article in tqdm(articles, desc="Processing articles", unit="article"):
    title = article.get("title", "")
    description = article.get("description", "")
    link = article.get("url")
    text = title + ". " + (description if description else "")
    timestamp = article.get("publishedAt")

    vader_compound = sia.polarity_scores(text)["compound"]
    if vader_compound >= 0.05:
        vader_sentiment = "positive"
    elif vader_compound <= -0.05:
        vader_sentiment = "negative"
    else:
        vader_sentiment = "neutral"

    fin_sentiment, fin_conf = finbert_sentiment(text)
    agreement = vader_sentiment == fin_sentiment

    records.append({
        "title": title,
        "sentence": text,
        "link": link,
        "final_sentiment": fin_sentiment if agreement else "mixed",
        "confidence": fin_conf,
        "finbert_sentiment": fin_sentiment,
        "finbert_confidence": fin_conf,
        "vader_sentiment": vader_sentiment,
        "vader_compound": vader_compound,
        "agreement": agreement,
        "timestamp": timestamp
    })



df = pd.DataFrame(records)
df["timestamp"] = pd.to_datetime(df["timestamp"], errors="coerce")

df.to_csv("scr.csv", index=False)
print("\nSaved CSV: scr.csv")
