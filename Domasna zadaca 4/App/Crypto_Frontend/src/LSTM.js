import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

export default function LSTMAnalysis() {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(0);
    const [selectedRow, setSelectedRow] = useState(null);
    const [search, setSearch] = useState("");
    const size = 30;

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const res = await fetch("http://localhost:8080/api/lstm");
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

    const filteredData = data.filter(row =>
        Object.values(row).some(val =>
            val?.toString().toLowerCase().includes(search.toLowerCase())
        )
    );

    const start = page * size;
    const end = start + size;
    const pageData = filteredData.slice(start, end);

    const columns = [
        { label: "Symbol", key: "symbol" },
        { label: "RMSE", key: "rmse" },
        { label: "MAPE", key: "mape" },
        { label: "R2", key: "r2" },
        { label: "Validation Samples", key: "validationSamples" }
    ];

    return (
        <div style={{ padding: "20px", fontFamily: "Segoe UI", color: "white" }}>
            <h1 style={{ textAlign: "center", marginBottom: "20px" }}>
                LSTM Analysis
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
                    {/* SEARCH INPUT */}
                    <input
                        type="text"
                        placeholder="Search coin..."
                        value={search}
                        onChange={e => { setSearch(e.target.value); setPage(0); }}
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

                    <div style={{ overflowX: "auto" }}>
                        <table style={{
                            width: "100%",
                            borderCollapse: "collapse",
                            background: "rgba(0,0,0,0.4)"
                        }}>
                            <thead style={{ background: "rgba(255,255,255,0.1)" }}>
                            <tr>
                                {columns.map(col => (
                                    <th key={col.key} style={thStyle}>{col.label}</th>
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
                </div>
            )}

            {/* Pagination */}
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
                <Link to="/details" style={{ color: "#8425d5", fontWeight: "bold", textDecoration: "none" }}>
                    ← Back to Crypto Details
                </Link>
            </div>

            {/* Modal */}
            {selectedRow && (
                <div style={modalOverlayStyle} onClick={() => setSelectedRow(null)}>
                    <div style={modalContentStyle} onClick={(e) => e.stopPropagation()}>
                        <h2 style={{ marginBottom: "15px", color: "#8425d5" }}>{selectedRow.symbol} Details</h2>
                        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                            {columns.map(col => (
                                <div key={col.key} style={modalRowStyle}>
                                    <span style={{ fontWeight: "bold" }}>{col.label}:</span>
                                    <span>{selectedRow[col.key] ?? "-"}</span>
                                </div>
                            ))}
                        </div>
                        <button onClick={() => setSelectedRow(null)} style={{ ...btnStyle, marginTop: "20px", alignSelf: "center" }}>
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

// Styles
const thStyle = {
    padding: "10px",
    fontWeight: "bold",
    borderBottom: "2px solid rgba(255,255,255,0.1)"
};

const tdStyle = {
    padding: "10px",
    borderBottom: "1px solid rgba(255,255,255,0.05)",
    cursor: "pointer"
};

const rowStyle = {
    transition: "0.2s",
    cursor: "pointer",
    hover: { background: "rgba(255,255,255,0.05)" }
};

const btnStyle = {
    padding: "10px 18px",
    borderRadius: "8px",
    background: "#8425d5",
    border: "none",
    color: "white",
    cursor: "pointer",
    fontSize: "16px"
};

const modalOverlayStyle = {
    position: "fixed",
    top: 0, left: 0,
    width: "100%",
    height: "100%",
    background: "rgba(0,0,0,0.7)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999
};

const modalContentStyle = {
    background: "rgba(0,0,0,0.9)",
    padding: "25px",
    borderRadius: "12px",
    minWidth: "300px",
    maxWidth: "500px",
    color: "white",
    boxShadow: "0 4px 30px rgba(0,0,0,0.5)"
};

const modalRowStyle = {
    display: "flex",
    justifyContent: "space-between",
    padding: "5px 0",
    borderBottom: "1px solid rgba(255,255,255,0.1)"
};
