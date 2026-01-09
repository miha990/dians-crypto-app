# sentiment_analysis_refactored.py
# Patterns: Strategy, Decorator, Template Method
import pandas as pd
import nltk
from abc import ABC, abstractmethod
from tqdm import tqdm
import numpy as np
import torch
import feedparser
from nltk.sentiment import SentimentIntensityAnalyzer
from transformers import AutoTokenizer, AutoModelForSequenceClassification


MAX_ARTICLES = 500

RSS_URLS = [
    "https://news.google.com/rss/search?q=bitcoin&hl=en-US&gl=US&ceid=US:en",
    "https://news.google.com/rss/search?q=btc+price&hl=en-US&gl=US&ceid=US:en",
    "https://news.google.com/rss/search?q=ethereum&hl=en-US&gl=US&ceid=US:en",
    "https://news.google.com/rss/search?q=eth+price&hl=en-US&gl=US&ceid=US:en",
    "https://news.google.com/rss/search?q=crypto+market&hl=en-US&gl=US&ceid=US:en"
]


# =========================
# Strategy
# =========================
class SentimentStrategy(ABC):
    @abstractmethod
    def analyze(self, text: str):
        pass


class VaderSentimentStrategy(SentimentStrategy):
    def __init__(self):
        nltk.download("vader_lexicon")
        self.sia = SentimentIntensityAnalyzer()

    def analyze(self, text: str):
        compound = self.sia.polarity_scores(text)["compound"]
        if compound >= 0.05:
            return "positive", compound
        elif compound <= -0.05:
            return "negative", compound
        else:
            return "neutral", compound


class FinBertSentimentStrategy(SentimentStrategy):
    def __init__(self):
        self.tokenizer = AutoTokenizer.from_pretrained("yiyanghkust/finbert-tone")
        self.model = AutoModelForSequenceClassification.from_pretrained("yiyanghkust/finbert-tone")

    def analyze(self, text: str):
        inputs = self.tokenizer(text, return_tensors="pt", truncation=True, padding=True)
        outputs = self.model(**inputs)
        probs = torch.nn.functional.softmax(outputs.logits, dim=-1).detach().numpy()[0]
        label = ["positive", "neutral", "negative"][np.argmax(probs)]
        confidence = float(np.max(probs))
        return label, confidence


# =========================
# Decorator
# =========================
class SentimentDecorator(SentimentStrategy):
    def __init__(self, wrapped: SentimentStrategy, name: str):
        self.wrapped = wrapped
        self.name = name

    def analyze(self, text: str):
        result = self.wrapped.analyze(text)
        return result


class LoggingSentimentDecorator(SentimentDecorator):
    def analyze(self, text: str):
        label, score = super().analyze(text)
        # light logging (no logic change)
        # print(f"[{self.name}] {label} ({score})")
        return label, score


# =========================
# Template Method Pipeline
# =========================
class SentimentPipeline:
    def __init__(self, rss_urls, max_articles=500):
        self.rss_urls = rss_urls
        self.max_articles = max_articles

        self.vader = LoggingSentimentDecorator(VaderSentimentStrategy(), "VADER")
        self.finbert = LoggingSentimentDecorator(FinBertSentimentStrategy(), "FINBERT")

    def fetch_articles(self):
        articles = []
        for rss_url in self.rss_urls:
            feed = feedparser.parse(rss_url)
            for entry in feed.entries:
                articles.append({
                    "title": entry.title if hasattr(entry, "title") else "",
                    "description": entry.summary if hasattr(entry, "summary") else "",
                    "url": entry.link if hasattr(entry, "link") else "",
                    "publishedAt": entry.published if hasattr(entry, "published") else None
                })
                if len(articles) >= self.max_articles:
                    break
            if len(articles) >= self.max_articles:
                break

        print(f"Fetched TOTAL {len(articles)} articles")
        return articles

    def run(self, output_csv="sentiment_strat_microservice.csv"):
        articles = self.fetch_articles()

        records = []
        for article in tqdm(articles, desc="Processing articles", unit="article"):
            title = article.get("title", "")
            description = article.get("description", "")
            link = article.get("url")
            text = title + ". " + (description if description else "")
            timestamp = article.get("publishedAt")

            vader_sentiment, vader_compound = self.vader.analyze(text)
            fin_sentiment, fin_conf = self.finbert.analyze(text)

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
        df.to_csv(output_csv, index=False)
        print(f"\nSaved CSV: {output_csv}")


if __name__ == "__main__":
    SentimentPipeline(RSS_URLS, MAX_ARTICLES).run("sentiment_strat_microservice.csv")
