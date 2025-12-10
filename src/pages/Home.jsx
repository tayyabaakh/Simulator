import React from "react";
import { useNavigate } from "react-router-dom";
import "../css/home.css";

export default function Home() {
  const navigate = useNavigate();

  return (
    <>
      <div className="home-container">
        <div className="content-box">
          <h1 className="title">Simulation & Queuing Calculator</h1>

          <h4 className="subtitle">Group Members:</h4>
          <ul className="member-list">
            <li>Tayyaba Akhter (B21110006169)</li>
            <li>Syed Muddasir Abidi  (B21110006161)</li>
            <li>Syed Mubashir Abidi (B21110006160)</li>
            <li>Hilal Mehdi (B21110006153)</li>
            <li>Muhammad Minhal (B21110006153)</li>
            <li>Agha Araf (B21110006153)</li>

          </ul>

          <h3 className="teacher">Submitted to: Dr. Shaista Rais</h3>
          <h2 className="title">Select Mode</h2>

          <div className="btn-group">
            <button className="main-btn" onClick={() => navigate("/queue")}>
              Queuing Calculator
            </button>
            <button className="main-btn" onClick={() => navigate("/simulation")}>
              Simulator
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
