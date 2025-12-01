import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";


function List() {
    const [coins, setCoins] = useState([]);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(0);
    const size = 50; // број на записи по страница

    useEffect(() => {
        const fetchCoins = async () => {
            setLoading(true);
            try {
                const res = await fetch(`http://localhost:8080/api/coins?page=${page}&size=${size}`);
                if (!res.ok) throw new Error("Network response was not ok");

                const data = await res.json();

                // Твојот backend враќа директно List<CoinData>
                if (Array.isArray(data)) {
                    setCoins(data);
                } else {
                    setCoins([]);
                }
            } catch (error) {
                console.error("Error fetching data:", error);
                setCoins([]);
            } finally {
                setLoading(false);
            }
        };

        fetchCoins();
    }, [page]);

    return (
        <div style={{ padding: "20px", fontFamily: "Arial" }}>
            <h1>Crypto Coins</h1>

            {loading && <p>Loading...</p>}

            {!loading && coins.length === 0 && <p>No data available</p>}

            {!loading && coins.length > 0 && (
                <table border="1" cellPadding="5" style={{ borderCollapse: "collapse", width: "100%" }}>
                    <thead>
                    <tr>
                        <th>Coin ID</th>
                        <th>Symbol</th>
                        <th>Date</th>
                        <th>Open</th>
                        <th>High</th>
                        <th>Low</th>
                        <th>Close</th>
                        <th>Volume</th>
                    </tr>
                    </thead>
                    <tbody>
                    {coins.map((coin) => (
                        <tr key={coin.coinId + coin.date}>
                            <td>{coin.coinId}</td>
                            <td>{coin.symbol}</td>
                            <td>{coin.date}</td>
                            <td>{coin.open}</td>
                            <td>{coin.high}</td>
                            <td>{coin.low}</td>
                            <td>{coin.close}</td>
                            <td>{coin.volume}</td>
                            <td>
                                <Link to={`/coins/${coin.id}`}>{coin.id}</Link>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}

            <div style={{ marginTop: "20px" }}>
                <button onClick={() => setPage((prev) => Math.max(prev - 1, 0))} disabled={page === 0}>
                    Previous
                </button>
                <span style={{ margin: "0 10px" }}>
          Page: {page + 1}
        </span>
                <button
                    onClick={() => setPage((prev) => prev + 1)}
                    disabled={coins.length < size}
                >
                    Next
                </button>
            </div>
        </div>
    );
}

export default List;