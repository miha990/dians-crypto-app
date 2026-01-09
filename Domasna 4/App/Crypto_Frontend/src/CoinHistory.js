import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Chart } from "chart.js/auto";

function CoinHistory() {
    const { symbol } = useParams();
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(0);
    const [chartType, setChartType] = useState("open"); // open, high, low, close, volume
    const [timeRange, setTimeRange] = useState("1Y"); // 1D, 1W, 1M, 1Y, 5Y, 10Y
    const size = 30;
    const chartRef = React.useRef(null);
    let chartInstance = React.useRef(null);

    const chartColors = {
        open: "#3a56dc",
        high: "#e334c1",
        low: "#0a6487",
        close: "#8425d5",
        volume: "#8b5cf6"
    };

    useEffect(() => {
        if (!symbol) return;

        const API = process.env.REACT_APP_API_URL;
        const fetchHistory = async () => {
            setLoading(true);
            try {
                const res = await fetch(`${API}/api/coins/history?symbol=${symbol}`);
                const data = await res.json();
                setHistory(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error(err);
                setHistory([]);
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, [symbol]);

    // // Filter history based on timeRange
    // const filterByTimeRange = (data, range) => {
    //     if (!data || data.length === 0) return [];
    //     const now = new Date();
    //     let startDate = new Date(data[0].date);
    //
    //     switch(range) {
    //         case "1M":
    //             startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    //             break;
    //         case "1Y":
    //             startDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
    //             break;
    //         case "5Y":
    //             startDate = new Date(now.getFullYear() - 5, now.getMonth(), now.getDate());
    //             break;
    //         case "10Y":
    //             startDate = new Date(now.getFullYear() - 10, now.getMonth(), now.getDate());
    //             break;
    //         default:
    //             startDate = new Date(data[0].date);
    //     }
    //
    //     return data.filter(d => new Date(d.date) >= startDate);
    // };

    const filterByTimeRange = (data, range) => {
        if (!data || data.length === 0) return [];

        // Последниот датум од CSV (најнов податок)
        const lastDate = new Date(data[data.length - 1].date);
        let startDate;

        switch (range) {
            case "1M":
                startDate = new Date(lastDate);
                startDate.setMonth(startDate.getMonth() - 1);
                break;

            case "1Y":
                startDate = new Date(lastDate);
                startDate.setFullYear(startDate.getFullYear() - 1);
                break;

            case "5Y":
                startDate = new Date(lastDate);
                startDate.setFullYear(startDate.getFullYear() - 5);
                break;

            case "10Y":
                startDate = new Date(lastDate);
                startDate.setFullYear(startDate.getFullYear() - 10);
                break;

            default:
                startDate = new Date(data[0].date);
        }

        return data.filter(d => new Date(d.date) >= startDate);
    };

    // Update chart whenever history, chartType, or timeRange changes
    useEffect(() => {
        const filteredData = filterByTimeRange(history, timeRange);
        const labels = filteredData.map(d => d.date);
        const dataPoints = filteredData.map(d => d[chartType]);

        // Ако постои график, уништи го
        if (chartInstance.current) {
            chartInstance.current.destroy();
        }

        // Креирај нов график
        if (chartRef.current) {
            chartInstance.current = new Chart(chartRef.current, {
                type: 'line',
                data: {
                    labels,
                    datasets: [
                        {
                            label: `${symbol} ${chartType}`,
                            data: dataPoints,
                            borderColor: chartColors[chartType],
                            backgroundColor: chartColors[chartType] + "33", // малку прозирна позадина
                            fill: true,
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        x: { display: true },
                        y: { display: true }
                    }
                }
            });
        }
    }, [history, chartType, timeRange, symbol]);


    const start = page * size;
    const end = start + size;
    const pageData = history.slice(start, end);

    return (
        <div style={{ padding: "20px", fontFamily: "Segoe UI", color: "white" }}>
            <h1 style={{ textAlign: "center", marginBottom: "20px" }}>
                {symbol} - Historical Data
            </h1>

            {/* Chart Controls */}
            <div style={{ marginBottom: "20px", textAlign: "center" }}>
                <span style={{ marginRight: "10px" }}>Data:</span>
                {["open", "high", "low", "close", "volume"].map(type => (
                    <button
                        key={type}
                        onClick={() => setChartType(type)}
                        style={{
                            ...btnStyle,
                            background: chartType === type ? "#3a56dc" : "#8425d5",
                            marginRight: "5px",
                            padding: "6px 12px",
                            fontSize:"12px"
                        }}
                    >
                        {type.toUpperCase()}
                    </button>
                ))}
            </div>

            <div style={{ marginBottom: "20px", textAlign: "center" }}>
                <span style={{ marginRight: "10px" }}>Time:</span>
                {["1M", "1Y", "5Y", "10Y"].map(range => (
                    <button
                        key={range}
                        onClick={() => setTimeRange(range)}
                        style={{
                            ...btnStyle,
                            background: timeRange === range ? "#3a56dc" : "#8425d5",
                            marginRight: "5px",
                            padding: "6px 12px",
                            fontSize: "11px",
                        }}
                    >
                        {range}
                    </button>
                ))}
            </div>

            {/* Chart */}
            <div style={{ width: "100%", height: "400px", marginBottom: "20px" }}>
                <canvas ref={chartRef}></canvas>
            </div>

            {loading && <p>Loading...</p>}
            {!loading && history.length === 0 && <p>No data available</p>}

            {!loading && history.length > 0 && (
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
                            background: "rgba(0,0,0,0.4)",
                            borderRadius: "12px",
                            overflow: "hidden"
                        }}>
                            <thead style={{ background: "rgba(255,255,255,0.1)" }}>
                            <tr>
                                <th style={thStyle}>Coin ID</th>
                                <th style={thStyle}>Symbol</th>
                                <th style={thStyle}>Date</th>
                                <th style={thStyle}>Open</th>
                                <th style={thStyle}>High</th>
                                <th style={thStyle}>Low</th>
                                <th style={thStyle}>Close</th>
                                <th style={thStyle}>Volume</th>
                            </tr>
                            </thead>
                            <tbody>
                            {pageData.map((coin) => (
                                <tr key={coin.coinId + coin.date} style={rowStyle}>
                                    <td style={tdStyle}>{coin.coinId}</td>
                                    <td style={tdStyle}>{coin.symbol}</td>
                                    <td style={tdStyle}>{coin.date}</td>
                                    <td style={tdStyle}>{coin.open}</td>
                                    <td style={tdStyle}>{coin.high}</td>
                                    <td style={tdStyle}>{coin.low}</td>
                                    <td style={tdStyle}>{coin.close}</td>
                                    <td style={tdStyle}>{coin.volume}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Pagination */}
            <div style={{ marginTop: "20px", textAlign: "center" }}>
                <button
                    onClick={() => setPage((prev) => Math.max(prev - 1, 0))}
                    disabled={page === 0}
                    style={btnStyle}
                >
                    Previous
                </button>

                <span style={{ margin: "0 15px", fontSize: "18px" }}>
                    Page {page + 1}
                </span>

                <button
                    onClick={() => setPage((prev) => prev + 1)}
                    disabled={pageData.length < size}
                    style={btnStyle}
                >
                    Next
                </button>
            </div>

            <div style={{ textAlign: "center", marginTop: "20px" }}>
                <Link to="/details" style={{ color: "#895ddd", fontWeight: "bold", textDecoration: "none" }}>
                    ← Back to Crypto List
                </Link>
            </div>
        </div>
    );
}

const thStyle = {
    padding: "10px",
    fontWeight: "bold",
    textAlign: "left",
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
    fontSize: "16px",
    transition: "0.25s"
};

export default CoinHistory;
