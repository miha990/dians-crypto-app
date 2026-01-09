import React from "react";
import { useNavigate } from "react-router-dom";

export default function Home() {
    const navigate = useNavigate();

    return (
        <main className="home-page">
            <div className="section" style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
                <h1>
                    Buy, Sell & Accept <span className="gradient-text">Cryptocurrency</span> With Ease
                </h1>
                <p>A fast, secure, and user-friendly platform to trade top digital assets.</p>
                <button className="action" onClick={() => navigate("/details")}>
                    Get Started
                </button>
            </div>
        </main>
    );
}
