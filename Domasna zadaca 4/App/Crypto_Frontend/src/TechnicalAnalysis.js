import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

export default function TechnicalAnalysis() {
    const [dailyData, setDailyData] = useState([]);
    const [weeklyData, setWeeklyData] = useState([]);
    const [monthlyData, setMonthlyData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [pageDaily, setPageDaily] = useState(0);
    const [pageWeekly, setPageWeekly] = useState(0);
    const [pageMonthly, setPageMonthly] = useState(0);
    const [selectedRow, setSelectedRow] = useState(null);
    const [search, setSearch] = useState(""); // single search for all tables
    const size = 10;

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const dailyRes = await fetch("http://localhost:8080/api/analysis/daily");
                const weeklyRes = await fetch("http://localhost:8080/api/analysis/weekly");
                const monthlyRes = await fetch("http://localhost:8080/api/analysis/monthly");

                const dailyJson = await dailyRes.json();
                const weeklyJson = await weeklyRes.json();
                const monthlyJson = await monthlyRes.json();

                setDailyData(Array.isArray(dailyJson) ? dailyJson : []);
                setWeeklyData(Array.isArray(weeklyJson) ? weeklyJson : []);
                setMonthlyData(Array.isArray(monthlyJson) ? monthlyJson : []);
            } catch (err) {
                console.error(err);
                setDailyData([]);
                setWeeklyData([]);
                setMonthlyData([]);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const columns = [
        { label: "Date", key: "date" },
        { label: "Coin ID", key: "coinId" },
        { label: "Symbol", key: "symbol" },
        { label: "Open", key: "open" },
        { label: "High", key: "high" },
        { label: "Low", key: "low" },
        { label: "Close", key: "close" },
        { label: "Volume", key: "volume" },
        { label: "RSI 14", key: "rsi14" },
        { label: "MACD", key: "macd" },
        { label: "MACD Signal", key: "macdSignal" },
        { label: "MACD Hist", key: "macdHist" },
        { label: "Stoch %K", key: "stochK" },
        { label: "Stoch %D", key: "stochD" },
        { label: "ADX 14", key: "adx14" },
        { label: "+DI 14", key: "plusDi14" },
        { label: "-DI 14", key: "minusDi14" },
        { label: "CCI 20", key: "cci20" },
        { label: "SMA 20", key: "sma20" },
        { label: "SMA 50", key: "sma50" },
        { label: "EMA 20", key: "ema20" },
        { label: "EMA 50", key: "ema50" },
        { label: "BB Signal", key: "bbSignal" }
    ];

    const getSignalStyle = (value) => {
        switch ((value || "").toLowerCase()) {
            case "buy":
                return { color: "#00ff00", symbol: "🟢" };
            case "sell":
                return { color: "#ff3b3b", symbol: "🔴" };
            case "hold":
                return { color: "#ffeb3b", symbol: "🟡" };
            default:
                return { color: "#ffffff", symbol: "" };
        }
    };

    const renderTable = (data, page, setPage, title) => {
        const filteredData = data.filter(row =>
            row.symbol?.toLowerCase().includes(search.toLowerCase())
        );

        const start = page * size;
        const end = start + size;
        const pageData = filteredData.slice(start, end);

        return (
            <div style={{ marginBottom: "40px" }}>
                <h2 style={{ textAlign: "center", marginBottom: "15px" }}>{title}</h2>

                {filteredData.length === 0 ? (
                    <p style={{ textAlign: "center" }}>No data available</p>
                ) : (
                    <div style={{
                        background: "rgba(255,255,255,0.05)",
                        padding: "15px",
                        borderRadius: "12px",
                        boxShadow: "0 4px 20px rgba(0,0,0,0.4)"
                    }}>
                        <div style={{ overflowX: "auto" }}>
                            <table style={{
                                width: "100%",
                                borderCollapse: "collapse",
                                background: "rgba(0,0,0,0.4)"
                            }}>
                                <thead style={{ background: "rgba(255,255,255,0.1)" }}>
                                <tr>
                                    {columns.map(col => (
                                        <th key={col.key} style={thStyle}>
                                            {col.label}
                                        </th>
                                    ))}
                                </tr>
                                </thead>
                                <tbody>
                                {pageData.map((row, i) => (
                                    <tr
                                        key={i}
                                        style={rowStyle}
                                        onClick={() => setSelectedRow(row)}
                                    >
                                        {columns.map(col => (
                                            <td key={col.key} style={tdStyle}>
                                                {row[col.key] ?? "-"}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                        <div style={{ marginTop: "15px", textAlign: "center" }}>
                            <button
                                onClick={() => setPage(p => Math.max(p - 1, 0))}
                                disabled={page === 0}
                                style={btnStyle}
                            >
                                Previous
                            </button>
                            <span style={{ margin: "0 15px", fontSize: "16px" }}>
                                Page {page + 1}
                            </span>
                            <button
                                onClick={() => setPage(p => p + 1)}
                                disabled={pageData.length < size}
                                style={btnStyle}
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div style={{ padding: "20px", fontFamily: "Segoe UI", color: "white" }}>
            <h1 style={{ textAlign: "center", marginBottom: "20px" }}>
                Technical Analysis
            </h1>

            {/* SEARCH INPUT */}
            <div style={{ textAlign: "center" }}>
                <input
                    type="text"
                    placeholder="Search coin..."
                    value={search}
                    onChange={e => { setSearch(e.target.value); setPageDaily(0); setPageWeekly(0); setPageMonthly(0); }}
                    style={{
                        width: '1340px',
                        padding: '0.8rem',
                        borderRadius: '6px',
                        margin: '1rem 0',
                        background: '#1a1a1a',
                        border: 'none',
                        color: 'white'
                    }}
                />
            </div>

            {loading && <p>Loading...</p>}

            {!loading && renderTable(dailyData, pageDaily, setPageDaily, "Daily (All Coins)")}
            {!loading && renderTable(weeklyData, pageWeekly, setPageWeekly, "Weekly (All Coins)")}
            {!loading && renderTable(monthlyData, pageMonthly, setPageMonthly, "Monthly (All Coins)")}

            <div style={{ textAlign: "center", marginTop: "20px" }}>
                <Link to="/details" style={{ color: "#895ddd", fontWeight: "bold", textDecoration: "none" }}>
                    ← Back to Crypto List
                </Link>
            </div>

            {/* POPUP MODAL */}
            {selectedRow && (
                <div style={popupOverlayStyle} onClick={() => setSelectedRow(null)}>
                    <div style={popupContentStyle} onClick={(e) => e.stopPropagation()}>
                        <h2 style={{ marginBottom: "20px", textAlign: "center" }}>
                            {selectedRow.symbol} – Full Details
                        </h2>
                        <div style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "12px",
                            justifyContent: "center"
                        }}>
                            {columns.map(col => {
                                if (["bbSignal"].includes(col.key)) {
                                    const style = getSignalStyle(selectedRow[col.key]);
                                    return (
                                        <div key={col.key} style={{ ...popupSignalStyle, borderColor: style.color, flex: "0 1 180px" }}>
                                            <span style={{ fontWeight: "bold" }}>{style.symbol} {col.label}:</span>
                                            <span style={{ marginLeft: "8px", color: style.color }}>{selectedRow[col.key]}</span>
                                        </div>
                                    );
                                }
                                return (
                                    <div key={col.key} style={{ ...popupItemStyle, flex: "0 1 180px" }}>
                                        <div style={{ fontWeight: "bold", color: "#a78bfa" }}>{col.label}</div>
                                        <div style={{ color: "#f5f5f5" }}>{selectedRow[col.key] ?? "-"}</div>
                                    </div>
                                );
                            })}
                        </div>
                        <button
                            onClick={() => setSelectedRow(null)}
                            style={{ ...btnStyle, marginTop: "20px", display: "block", marginLeft: "auto", marginRight: "auto" }}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            {/* Inline style for animations */}
            <style>
                {`
                @keyframes fadeIn {
                  from { opacity: 0; } 
                  to { opacity: 1; }
                }

                @keyframes zoomIn {
                  from { transform: scale(0.8); opacity: 0; } 
                  to { transform: scale(1); opacity: 1; }
                }
                `}
            </style>
        </div>
    );
}

const thStyle = {
    padding: "10px",
    fontWeight: "bold",
    borderBottom: "2px solid rgba(255,255,255,0.1)"
};

const tdStyle = {
    padding: "10px",
    borderBottom: "1px solid rgba(255,255,255,0.05)"
};

const rowStyle = {
    transition: "0.2s",
    cursor: "pointer"
};

const btnStyle = {
    padding: "10px 18px",
    borderRadius: "8px",
    background: "#6b21a8",
    border: "none",
    color: "white",
    cursor: "pointer",
    fontSize: "16px"
};

const popupOverlayStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    backgroundColor: "rgba(0,0,0,0.7)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 9999,
    animation: "fadeIn 0.3s ease"
};

const popupContentStyle = {
    background: "rgba(0,0,0,0.95)",
    padding: "25px",
    borderRadius: "15px",
    width: "95%",
    maxHeight: "100%",
    maxWidth: "900px",
    color: "white",
    boxShadow: "0 0 30px rgba(255,255,255,0.3)",
    transform: "scale(0.8)",
    animation: "zoomIn 0.3s forwards"
};

const popupItemStyle = {
    background: "rgba(255,255,255,0.05)",
    padding: "10px 12px",
    borderRadius: "10px",
    marginBottom: "8px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.3)"
};

const popupSignalStyle = {
    padding: "10px 12px",
    borderRadius: "12px",
    marginBottom: "8px",
    border: "2px solid",
    display: "flex",
    alignItems: "center",
    background: "rgba(0,0,0,0.3)"
};
