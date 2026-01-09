import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

export default function SentimentPro() {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(0);
    const [search, setSearch] = useState("");
    const [selected, setSelected] = useState(null);
    const [sentimentFilter, setSentimentFilter] = useState("ALL");

    const size = 5;

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const res = await fetch("http://localhost:8080/api/sentiment");
                const json = await res.json();
                setData(Array.isArray(json) ? json : []);
            } catch {
                setData([]);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    /* ===== SENTIMENT NORMALIZATION (case-insensitive) ===== */
    const normalizeSentiment = (s) => {
        if (!s) return "NEUTRAL";

        // JSON враќа: "positive" | "negative" | "neutral"
        if (typeof s === "string") {
            const val = s.toLowerCase();
            if (val === "positive") return "POSITIVE";
            if (val === "negative") return "NEGATIVE";
            return "NEUTRAL";
        }

        // fallback ако некогаш дојде број (VADER compound)
        if (typeof s === "number") {
            if (s >= 0.05) return "POSITIVE";
            if (s <= -0.05) return "NEGATIVE";
            return "NEUTRAL";
        }

        // fallback за други случаи
        return "NEUTRAL";
    };
    /* ================================================ */

    const filtered = data
        .filter(n =>
            Object.values(n).some(v =>
                v?.toString().toLowerCase().includes(search.toLowerCase())
            )
        )
        .filter(n => {
            const normSentiment = normalizeSentiment(n.finalSentiment); // <-- исправено тука
            return sentimentFilter === "ALL" ? true : normSentiment === sentimentFilter;
        });

    const start = page * size;
    const pageData = filtered.slice(start, start + size);

    return (
        <div style={pageStyle}>
            <header style={headerStyle}>
                <h2 style={{ margin: 0 }}>Crypto News Sentiment</h2>
            </header>

            <div style={{ display: "flex", gap: "15px", marginBottom: "25px" }}>
                <input
                    type="text"
                    placeholder="Search headlines, symbols, sentiment..."
                    value={search}
                    onChange={e => { setSearch(e.target.value); setPage(0); }}
                    style={{ ...searchStyle, flex: 1 }}
                />

                <select
                    value={sentimentFilter}
                    onChange={e => { setSentimentFilter(e.target.value); setPage(0); }}
                    style={selectStyle}
                >
                    <option value="ALL">All</option>
                    <option value="POSITIVE">Positive</option>
                    <option value="NEUTRAL">Neutral</option>
                    <option value="NEGATIVE">Negative</option>
                </select>
            </div>

            {loading && <p>Loading...</p>}
            {!loading && pageData.map((n, i) => (
                <div
                    key={i}
                    style={newsRow}
                    onClick={() => setSelected(n)}
                >
                    <div style={{ flex: 1 }}>
                        <h3 style={titleStyle}>
                            {n.url || n.link ? (
                                <a
                                    href={n.url || n.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{ color: "#c084fc", textDecoration: "none" }}
                                    onClick={e => e.stopPropagation()}
                                >
                                    {n.title || "Crypto Market News"}
                                </a>
                            ) : (
                                n.title || "Crypto Market News"
                            )}
                        </h3>

                        <p style={summaryStyle}>
                            {n.summary || n.content || "Read more"}
                        </p>

                        <div style={metaRow}>
                            <span style={sentimentBadge(normalizeSentiment(n.finalSentiment))}>
                                {normalizeSentiment(n.finalSentiment)}
                            </span>
                        </div>
                    </div>
                </div>
            ))}

            <div style={pagination}>
                <button
                    onClick={() => setPage(p => Math.max(p - 1, 0))}
                    disabled={page === 0}
                    style={btn}
                >
                    Previous
                </button>
                <span>Page {page + 1}</span>
                <button
                    onClick={() => setPage(p => p + 1)}
                    disabled={pageData.length < size}
                    style={btn}
                >
                    Next
                </button>
            </div>

            <div style={{ textAlign: "center", marginTop: 30 }}>
                <Link to="/details" style={backLink}>
                    ← Back to Crypto Details
                </Link>
            </div>

            {selected && (
                <div style={overlay} onClick={() => setSelected(null)}>
                    <div style={modal} onClick={e => e.stopPropagation()}>
                        <h3>
                            {selected.url || selected.link ? (
                                <a
                                    href={selected.url || selected.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{ color: "#c084fc", textDecoration: "none" }}
                                >
                                    {selected.title}
                                </a>
                            ) : (
                                selected.title
                            )}
                        </h3>

                        <p style={{ marginTop: 15 }}>
                            {selected.content || selected.summary}
                        </p>

                        <div style={{ marginTop: 20 }}>
                            <strong>Sentiment:</strong>{" "}
                            <span style={sentimentBadge(normalizeSentiment(selected.finalSentiment))}>
                                {normalizeSentiment(selected.finalSentiment)}
                            </span>
                        </div>

                        <button
                            style={{ ...btn, marginTop: 25 }}
                            onClick={() => setSelected(null)}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

/* ================= STYLES ================= */

const pageStyle = {
    padding: "30px",
    fontFamily: "Segoe UI",
    color: "white"
};

const headerStyle = {
    marginBottom: "25px"
};

const searchStyle = {
    padding: "14px",
    borderRadius: "8px",
    background: "#111",
    border: "1px solid rgba(255,255,255,0.08)",
    color: "white"
};

const selectStyle = {
    padding: "14px",
    borderRadius: "8px",
    background: "#111",
    border: "1px solid rgba(255,255,255,0.08)",
    color: "white",
    cursor: "pointer"
};

const newsRow = {
    display: "flex",
    padding: "20px",
    marginBottom: "15px",
    background: "linear-gradient(145deg,#0f0f0f,#1a1a1a)",
    borderRadius: "12px",
    cursor: "pointer",
    transition: "0.2s",
    border: "1px solid rgba(255,255,255,0.05)"
};

const titleStyle = {
    margin: 0,
    fontSize: "18px",
    color: "#c084fc"
};

const summaryStyle = {
    marginTop: "10px",
    opacity: 0.8,
    lineHeight: 1.5
};

const metaRow = {
    marginTop: "14px",
    display: "flex",
    gap: "12px"
};

const sentimentBadge = sentiment => ({
    padding: "6px 14px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "bold",
    background:
        sentiment === "POSITIVE" ? "rgba(0,255,150,0.15)" :
            sentiment === "NEGATIVE" ? "rgba(255,80,80,0.15)" :
                "rgba(255,200,0,0.15)",
    color:
        sentiment === "POSITIVE" ? "#00ff99" :
            sentiment === "NEGATIVE" ? "#ff4d4d" :
                "#ffcc00"
});

const pagination = {
    marginTop: "25px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "15px"
};

const btn = {
    padding: "10px 20px",
    background: "#8425d5",
    border: "none",
    borderRadius: "8px",
    color: "white",
    cursor: "pointer"
};

const backLink = {
    color: "#8425d5",
    textDecoration: "none",
    fontWeight: "bold"
};

const overlay = {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.75)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000
};

const modal = {
    background: "#0b0b0b",
    padding: "30px",
    borderRadius: "14px",
    maxWidth: "650px",
    boxShadow: "0 10px 40px rgba(0,0,0,0.6)"
};
