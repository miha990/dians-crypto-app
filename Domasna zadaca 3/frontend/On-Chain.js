import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

export default function OnChainAnalysis() {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(0);
    const size = 30;

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const res = await fetch("http://localhost:8080/api/onchain");
                const json = await res.json();
                setData(Array.isArray(json) ? json : []);
            } catch (err) {
                console.error(err);
                setData([]);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const start = page * size;
    const end = start + size;
    const pageData = data.slice(start, end);

    const columns = [
        { label: "Symbol", key: "symbol" },
        { label: "Active Addresses", key: "activeAddresses" },
        { label: "Transactions Count", key: "transactionsCount" },
        { label: "Exchange Flow", key: "exchangeFlow" },
        { label: "Hash Rate", key: "hashRate" },
        { label: "TVL", key: "tvl" },
        { label: "Market Cap", key: "marketCap" },
        { label: "Volume 24h", key: "volume24h" },
        { label: "NVT", key: "nvt" },
        { label: "MVRV", key: "mvrv" }
    ];

    return (
        <div style={{ padding: "20px", fontFamily: "Segoe UI", color: "white" }}>
            <h1 style={{ textAlign: "center", marginBottom: "20px" }}>
                On-Chain Analysis
            </h1>

            {loading && <p>Loading...</p>}
            {!loading && data.length === 0 && <p>No data available</p>}

            {!loading && data.length > 0 && (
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
                                <tr key={i} style={rowStyle}>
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
                </div>
            )}

            <div style={{ marginTop: "20px", textAlign: "center" }}>
                <button
                    onClick={() => setPage(p => Math.max(p - 1, 0))}
                    disabled={page === 0}
                    style={btnStyle}
                >
                    Previous
                </button>
                <span style={{ margin: "0 15px", fontSize: "18px" }}>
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

            <div style={{ textAlign: "center", marginTop: "20px" }}>
                <Link to="/details" style={{ color: "#10b981", fontWeight: "bold", textDecoration: "none" }}>
                    ← Back to Crypto Details
                </Link>
            </div>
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
    transition: "0.2s"
};

const btnStyle = {
    padding: "10px 18px",
    borderRadius: "8px",
    background: "#059669",
    border: "none",
    color: "white",
    cursor: "pointer",
    fontSize: "16px"
};
