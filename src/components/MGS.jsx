import React, { useState } from "react";
import '../css/queueing_model.css';

const MGS = () => {
  const [arrivalDistribution, setArrivalDistribution] = useState("poisson");
  const [interArrivalTime, setInterArrivalTime] = useState("0.3");
  const [serviceDistribution, setServiceDistribution] = useState("normal");
  const [meanServiceTime, setMeanServiceTime] = useState("0.25");
  const [stdDevServiceTime, setStdDevServiceTime] = useState("0.25");
  const [minServiceTime, setMinServiceTime] = useState("");
  const [maxServiceTime, setMaxServiceTime] = useState("");
  const [shapeParam, setShapeParam] = useState("");
  const [scaleParam, setScaleParam] = useState("");
  const [numServers, setNumServers] = useState("2");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  // Helper function to calculate factorial
  const factorial = (n) => {
    return n <= 1 ? 1 : n * factorial(n - 1);
  };

  const calculateMetrics = () => {
    let lambdaRate, mu, sigmaS2;

    // Arrival distribution calculation
    switch (arrivalDistribution) {
      case "exponential":
      case "poisson":
        lambdaRate = 1 / parseFloat(interArrivalTime);
        break;
      default:
        setError("Unsupported arrival distribution type.");
        return;
    }

    // Service distribution calculation
    if (serviceDistribution === "normal") {
      mu = 1 / parseFloat(meanServiceTime);
      sigmaS2 = Math.pow(parseFloat(stdDevServiceTime), 2);
    } else if (serviceDistribution === "uniform") {
      const min = parseFloat(minServiceTime);
      const max = parseFloat(maxServiceTime);
      if (min >= max) {
        setError("Minimum service time must be less than maximum service time.");
        return;
      }
      mu = 1 / ((min + max) / 2);
      sigmaS2 = Math.pow(max - min, 2) / 12;
    } else if (serviceDistribution === "gamma") {
      const shape = parseFloat(shapeParam);
      const scale = parseFloat(scaleParam);
      mu = 1 / (shape * scale);
      sigmaS2 = shape * Math.pow(scale, 2);
    } else if (serviceDistribution === "exponential") {
      mu = parseFloat(meanServiceTime);
      sigmaS2 = 1 / Math.pow(mu, 2);
    } else if (serviceDistribution === "poisson") {
      mu = parseFloat(meanServiceTime);
      sigmaS2 = meanServiceTime;
    } else {
      setError("Unsupported service distribution type.");
      return;
    }

    const s = parseInt(numServers);
    if (isNaN(s) || s <= 0) {
      setError("Number of servers must be a positive integer.");
      return;
    }

    const rho = lambdaRate / (s * mu);

    if (rho >= 1) {
      setError(
        "Utilization factor cannot be 1 or greater. Please adjust λ or the number of servers."
      );
      return;
    }

    // Corrected calculation for P0
    let P0_inv = 0;
    for (let k = 0; k < s; k++) {
      P0_inv += Math.pow(s * rho, k) / factorial(k);
    }
    P0_inv += Math.pow(s * rho, s) / (factorial(s) * (1 - rho));
    const P0 = 1 / P0_inv;

    // Calculating metrics
    const Lq = P0 * (Math.pow(lambdaRate / mu, s) * rho) / (factorial(s) * Math.pow(1 - rho, 2));
    const Wq = Lq / lambdaRate; // Average wait in queue
    const W = Wq + 1 / mu; // Average time spent in the system
    const L = lambdaRate * W; // Average number of customers in the system
    const idleTime = 1 - rho; // Proportion of time server is idle

    // Set results
    setResult({
      L,
      W,
      Lq,
      Wq,
      idleTime,
      utilization: rho,
      Cs2: sigmaS2 / Math.pow(1/mu, 2), // Coefficient of variation squared
    });
    setError(""); // Clear previous errors
  };

  const resetForm = () => {
    setArrivalDistribution("poisson");
    setInterArrivalTime("0.3");
    setServiceDistribution("normal");
    setMeanServiceTime("0.25");
    setStdDevServiceTime("0.25");
    setMinServiceTime("");
    setMaxServiceTime("");
    setShapeParam("");
    setScaleParam("");
    setNumServers("2");
    setResult(null);
    setError("");
  };

  // Render service distribution inputs based on selection
  const renderServiceInputs = () => {
    switch (serviceDistribution) {
      case "normal":
        return (
          <>
            <div className="input-group">
              <label className="input-label">Mean Service Time</label>
              <input
                type="number"
                className="input-field"
                value={meanServiceTime}
                onChange={(e) => setMeanServiceTime(e.target.value)}
                step="0.01"
                min="0.01"
              />
            </div>
            <div className="input-group">
              <label className="input-label">Standard Deviation</label>
              <input
                type="number"
                className="input-field"
                value={stdDevServiceTime}
                onChange={(e) => setStdDevServiceTime(e.target.value)}
                step="0.01"
                min="0.01"
              />
            </div>
          </>
        );
      case "uniform":
        return (
          <>
            <div className="input-group">
              <label className="input-label">Min Service Time</label>
              <input
                type="number"
                className="input-field"
                value={minServiceTime}
                onChange={(e) => setMinServiceTime(e.target.value)}
                placeholder="e.g., 0.1"
                step="0.01"
                min="0.01"
              />
            </div>
            <div className="input-group">
              <label className="input-label">Max Service Time</label>
              <input
                type="number"
                className="input-field"
                value={maxServiceTime}
                onChange={(e) => setMaxServiceTime(e.target.value)}
                placeholder="e.g., 0.4"
                step="0.01"
                min="0.01"
              />
            </div>
          </>
        );
      case "gamma":
        return (
          <>
            <div className="input-group">
              <label className="input-label">Shape Parameter (k)</label>
              <input
                type="number"
                className="input-field"
                value={shapeParam}
                onChange={(e) => setShapeParam(e.target.value)}
                placeholder="e.g., 2"
                step="0.1"
                min="0.1"
              />
            </div>
            <div className="input-group">
              <label className="input-label">Scale Parameter (θ)</label>
              <input
                type="number"
                className="input-field"
                value={scaleParam}
                onChange={(e) => setScaleParam(e.target.value)}
                placeholder="e.g., 0.5"
                step="0.1"
                min="0.1"
              />
            </div>
          </>
        );
      case "exponential":
      case "poisson":
        return (
          <div className="input-group">
            <label className="input-label">Mean Service Time</label>
            <input
              type="number"
              className="input-field"
              value={meanServiceTime}
              onChange={(e) => setMeanServiceTime(e.target.value)}
              step="0.01"
              min="0.01"
            />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="model-container animate-fadeIn">
      {/* Background Effect */}
      <div className="model-bg-effect"></div>
      
      {/* Header */}
      <div className="model-header">
        <div className="model-badge">
          <div className="model-badge-dot"></div>
          <span className="model-badge-text">M/G/S Queue Calculator</span>
        </div>
        
        <h1 className="model-title">M/G/S Queue Model</h1>
        
        <p className="model-subtitle">
          Multiple server queue with Poisson arrivals and general service time distributions
        </p>
      </div>

      {/* Main Content */}
      <div className="model-content animate-slideUp">
        {/* Input Section */}
        <div className="input-section">
          <h2 className="section-title">Input Parameters</h2>
          
          <div className="input-grid">
            {/* Arrival Distribution */}
            <div className="input-group">
              <label className="input-label">Arrival Distribution</label>
              <select
                className="input-field"
                value={arrivalDistribution}
                onChange={(e) => setArrivalDistribution(e.target.value)}
              >
                <option value="poisson">Poisson</option>
                <option value="exponential">Exponential</option>
              </select>
            </div>
            
            {/* Inter-arrival Time */}
            <div className="input-group">
              <label className="input-label">Inter-arrival Time</label>
              <input
                type="number"
                className="input-field"
                value={interArrivalTime}
                onChange={(e) => setInterArrivalTime(e.target.value)}
                step="0.01"
                min="0.01"
                placeholder="e.g., 0.3"
              />
            </div>
            
            {/* Number of Servers */}
            <div className="input-group">
              <label className="input-label">Number of Servers (s)</label>
              <input
                type="number"
                className="input-field"
                value={numServers}
                onChange={(e) => setNumServers(e.target.value)}
                min="1"
                step="1"
                placeholder="e.g., 2"
              />
            </div>
            
            {/* Service Distribution */}
            <div className="input-group">
              <label className="input-label">Service Distribution</label>
              <select
                className="input-field"
                value={serviceDistribution}
                onChange={(e) => setServiceDistribution(e.target.value)}
              >
                <option value="normal">Normal</option>
                <option value="uniform">Uniform</option>
                <option value="gamma">Gamma</option>
                <option value="exponential">Exponential</option>
                <option value="poisson">Poisson</option>
              </select>
            </div>
            
            {/* Dynamic Service Inputs */}
            {renderServiceInputs()}
            
            {/* System Info */}
            <div className="input-group" style={{ gridColumn: 'span 2' }}>
              <div style={{
                background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.1), rgba(0, 0, 0, 0.3))',
                border: '1px solid rgba(168, 85, 247, 0.3)',
                borderRadius: '10px',
                padding: '15px',
                marginTop: '10px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#c4b5fd' }}>Arrival Rate (λ):</span>
                  <span style={{ color: 'white', fontWeight: '500' }}>
                    {interArrivalTime ? (1/parseFloat(interArrivalTime)).toFixed(3) : '0'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px' }}>
                  <span style={{ color: '#c4b5fd' }}>Service Rate (μ):</span>
                  <span style={{ color: 'white', fontWeight: '500' }}>
                    {serviceDistribution === 'normal' ? (1/parseFloat(meanServiceTime)).toFixed(3) : 
                     serviceDistribution === 'exponential' ? parseFloat(meanServiceTime).toFixed(3) :
                     serviceDistribution === 'poisson' ? parseFloat(meanServiceTime).toFixed(3) : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Error Message */}
          {error && (
            <div style={{
              background: 'linear-gradient(135deg, rgba(220, 38, 38, 0.1), rgba(0, 0, 0, 0.3))',
              border: '1px solid rgba(220, 38, 38, 0.3)',
              borderRadius: '10px',
              padding: '15px',
              marginBottom: '20px',
              color: '#fca5a5'
            }}>
              ⚠️ {error}
            </div>
          )}
          
          {/* Buttons */}
          <div className="button-group">
            <button 
              className="model-button model-button-primary"
              onClick={calculateMetrics}
            >
              Calculate Metrics
            </button>
            
            <button 
              className="model-button model-button-reset"
              onClick={resetForm}
            >
              Reset All
            </button>
          </div>
        </div>

        {/* Results Section */}
        {result && (
          <div className="results-section">
            <h2 className="section-title">Performance Metrics</h2>
            
            <div className="results-grid">
              <div className="result-card">
                <div className="result-value">{result.L.toFixed(3)}</div>
                <div className="result-label">Customers in System (L)</div>
              </div>
              
              <div className="result-card">
                <div className="result-value">{result.W.toFixed(3)}</div>
                <div className="result-label">Time in System (W)</div>
              </div>
              
              <div className="result-card">
                <div className="result-value">{result.Lq.toFixed(3)}</div>
                <div className="result-label">Customers in Queue (Lq)</div>
              </div>
              
              <div className="result-card">
                <div className="result-value">{result.Wq.toFixed(3)}</div>
                <div className="result-label">Time in Queue (Wq)</div>
              </div>
              
              <div className="result-card">
                <div className="result-value">{(result.utilization * 100).toFixed(1)}%</div>
                <div className="result-label">Utilization (ρ)</div>
              </div>
              
              <div className="result-card">
                <div className="result-value">{(result.idleTime * 100).toFixed(1)}%</div>
                <div className="result-label">Idle Time</div>
              </div>
              
              <div className="result-card">
                <div className="result-value">{numServers}</div>
                <div className="result-label">Servers (s)</div>
              </div>
              
              <div className="result-card">
                <div className="result-value">{result.Cs2.toFixed(3)}</div>
                <div className="result-label">Cₛ² (Service Var.)</div>
              </div>
            </div>
          </div>
        )}

        {/* Formula Section */}
        <div className="formula-section">
          <h3 className="formula-title">M/G/S Formulas</h3>
          <div className="formula-box">
            ρ = λ/(sμ) | P₀ = [Σₖ₌₀ˢ⁻¹ (sρ)ᵏ/k! + (sρ)ˢ/(s!(1-ρ))]⁻¹
          </div>
          <div className="formula-box" style={{ marginTop: '10px' }}>
            Lq = P₀ * ((λ/μ)ˢ * ρ) / (s! * (1-ρ)²) | Wq = Lq/λ | W = Wq + 1/μ | L = λW
          </div>
          <p style={{ color: '#9ca3af', fontSize: '14px', marginTop: '10px' }}>
            Where: λ = arrival rate, μ = service rate, s = servers, ρ = utilization, Cₛ² = variance/service²
          </p>
        </div>

        {/* Distribution Info */}
        <div className="formula-section">
          <h3 className="formula-title">Supported Distributions</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(75,85,99,0.3)' }}>
              <div style={{ color: '#22c55e', fontWeight: '500' }}>Normal</div>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>Requires: μ, σ</div>
            </div>
            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(75,85,99,0.3)' }}>
              <div style={{ color: '#22c55e', fontWeight: '500' }}>Uniform</div>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>Requires: min, max</div>
            </div>
            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(75,85,99,0.3)' }}>
              <div style={{ color: '#22c55e', fontWeight: '500' }}>Gamma</div>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>Requires: k, θ</div>
            </div>
            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(75,85,99,0.3)' }}>
              <div style={{ color: '#22c55e', fontWeight: '500' }}>Exponential</div>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>Requires: μ</div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="model-navigation">
        <button 
          className="nav-button nav-button-back"
          onClick={() => window.history.back()}
        >
          ← Back to Models
        </button>
        
        <button 
          className="nav-button nav-button-help"
          onClick={() => alert("M/G/S Model Help: Select arrival and service distributions. Enter required parameters. The system calculates queue performance metrics for general service distributions.")}
        >
          Model Information
        </button>
      </div>
    </div>
  );
};

export default MGS;