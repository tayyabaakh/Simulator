import React, { useState } from "react";
import '../css/queueing_model.css';

const MG1 = () => {
  const [arrivalDistribution, setArrivalDistribution] = useState("poisson");
  const [interArrivalTime, setInterArrivalTime] = useState("0.3");
  const [serviceDistribution, setServiceDistribution] = useState("normal");
  const [meanServiceTime, setMeanServiceTime] = useState("0.25");
  const [stdDevServiceTime, setStdDevServiceTime] = useState("0.25");
  const [uniformA, setUniformA] = useState("");
  const [uniformB, setUniformB] = useState("");
  const [gammaK, setGammaK] = useState("");
  const [gammaTheta, setGammaTheta] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const calculateQueueParameters = () => {
    let lambdaRate, mu, sigma_s2;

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
    switch (serviceDistribution) {
      case "normal":
        mu = 1 / parseFloat(meanServiceTime);
        sigma_s2 = Math.pow(parseFloat(stdDevServiceTime), 2);
        break;

      case "uniform":
        const a = parseFloat(uniformA);
        const b = parseFloat(uniformB);
        if (a >= b) {
          setError("Minimum service time must be less than maximum service time.");
          return;
        }
        const meanUniformServiceTime = (a + b) / 2;
        mu = 1 / meanUniformServiceTime;
        sigma_s2 = Math.pow(b - a, 2) / 12;
        break;

      case "exponential":
        mu = parseFloat(meanServiceTime);
        sigma_s2 = 1 / Math.pow(mu, 2);
        break;

      case "poisson":
        mu = parseFloat(meanServiceTime);
        sigma_s2 = meanServiceTime;
        break;

      case "gamma":
        const k = parseFloat(gammaK);
        const theta = parseFloat(gammaTheta);
        const meanGammaServiceTime = k * theta;
        mu = 1 / meanGammaServiceTime;
        sigma_s2 = k * Math.pow(theta, 2);
        break;

      default:
        setError("Unsupported distribution type");
        return;
    }

    const rho = lambdaRate / mu;
    
    if (rho >= 1) {
      setError("Utilization factor cannot be 1 or greater. Please adjust λ or service rate.");
      setResult(null);
      return;
    }

    // Pollaczek-Khinchine formula for M/G/1
    const L = rho + (Math.pow(lambdaRate, 2) * sigma_s2 + Math.pow(rho, 2)) / (2 * (1 - rho));
    const W = L / lambdaRate;
    const L_q = L - rho;
    const W_q = L_q / lambdaRate;
    const idle_time = 1 - rho;
    const Cs2 = sigma_s2 / Math.pow(1/mu, 2); // Coefficient of variation squared

    // Setting results
    setResult({ L, W, L_q, W_q, idle_time, rho, Cs2 });
    setError(""); // Clear any previous errors
  };

  const resetForm = () => {
    setArrivalDistribution("poisson");
    setInterArrivalTime("0.3");
    setServiceDistribution("normal");
    setMeanServiceTime("0.25");
    setStdDevServiceTime("0.25");
    setUniformA("");
    setUniformB("");
    setGammaK("");
    setGammaTheta("");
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
                placeholder="e.g., 0.25"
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
                placeholder="e.g., 0.25"
              />
            </div>
          </>
        );
      case "uniform":
        return (
          <>
            <div className="input-group">
              <label className="input-label">Min Service Time (a)</label>
              <input
                type="number"
                className="input-field"
                value={uniformA}
                onChange={(e) => setUniformA(e.target.value)}
                step="0.01"
                min="0.01"
                placeholder="e.g., 0.1"
              />
            </div>
            <div className="input-group">
              <label className="input-label">Max Service Time (b)</label>
              <input
                type="number"
                className="input-field"
                value={uniformB}
                onChange={(e) => setUniformB(e.target.value)}
                step="0.01"
                min="0.01"
                placeholder="e.g., 0.4"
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
              placeholder="e.g., 0.25"
            />
          </div>
        );
      case "gamma":
        return (
          <>
            <div className="input-group">
              <label className="input-label">Shape Parameter (k)</label>
              <input
                type="number"
                className="input-field"
                value={gammaK}
                onChange={(e) => setGammaK(e.target.value)}
                step="0.1"
                min="0.1"
                placeholder="e.g., 2"
              />
            </div>
            <div className="input-group">
              <label className="input-label">Scale Parameter (θ)</label>
              <input
                type="number"
                className="input-field"
                value={gammaTheta}
                onChange={(e) => setGammaTheta(e.target.value)}
                step="0.1"
                min="0.1"
                placeholder="e.g., 0.5"
              />
            </div>
          </>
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
          <span className="model-badge-text">M/G/1 Queue Calculator</span>
        </div>
        
        <h1 className="model-title">M/G/1 Queue Model</h1>
        
        <p className="model-subtitle">
          Single server queue with Poisson arrivals and general service time distributions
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
                background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(0, 0, 0, 0.3))',
                border: '1px solid rgba(59, 130, 246, 0.3)',
                borderRadius: '10px',
                padding: '15px',
                marginTop: '10px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#93c5fd' }}>Arrival Rate (λ):</span>
                  <span style={{ color: 'white', fontWeight: '500' }}>
                    {interArrivalTime ? (1/parseFloat(interArrivalTime)).toFixed(3) : '0'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px' }}>
                  <span style={{ color: '#93c5fd' }}>Service Rate (μ):</span>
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
              onClick={calculateQueueParameters}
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
                <div className="result-value">{result.L_q.toFixed(3)}</div>
                <div className="result-label">Customers in Queue (Lq)</div>
              </div>
              
              <div className="result-card">
                <div className="result-value">{result.W_q.toFixed(3)}</div>
                <div className="result-label">Time in Queue (Wq)</div>
              </div>
              
              <div className="result-card">
                <div className="result-value">{(result.rho * 100).toFixed(1)}%</div>
                <div className="result-label">Utilization (ρ)</div>
              </div>
              
              <div className="result-card">
                <div className="result-value">{(result.idle_time * 100).toFixed(1)}%</div>
                <div className="result-label">Idle Time</div>
              </div>
              
              <div className="result-card">
                <div className="result-value">{result.Cs2.toFixed(3)}</div>
                <div className="result-label">Cₛ² (Service Var.)</div>
              </div>
              
              <div className="result-card">
                <div className="result-value">1</div>
                <div className="result-label">Server</div>
              </div>
            </div>
          </div>
        )}

        {/* Formula Section */}
        <div className="formula-section">
          <h3 className="formula-title">M/G/1 Formulas (Pollaczek-Khinchine)</h3>
          <div className="formula-box">
            L = ρ + (λ²σₛ² + ρ²) / (2(1-ρ)) | W = L/λ | Lq = L - ρ | Wq = Lq/λ
          </div>
          <p style={{ color: '#9ca3af', fontSize: '14px', marginTop: '10px' }}>
            Where: λ = arrival rate, μ = service rate, ρ = λ/μ, σₛ² = service time variance
          </p>
        </div>

        {/* Distribution Info */}
        <div className="formula-section">
          <h3 className="formula-title">Supported Service Distributions</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(75,85,99,0.3)' }}>
              <div style={{ color: '#22c55e', fontWeight: '500' }}>Normal</div>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>Mean: μ, Std Dev: σ</div>
            </div>
            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(75,85,99,0.3)' }}>
              <div style={{ color: '#22c55e', fontWeight: '500' }}>Uniform</div>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>Range: [a, b]</div>
            </div>
            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(75,85,99,0.3)' }}>
              <div style={{ color: '#22c55e', fontWeight: '500' }}>Gamma</div>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>Shape: k, Scale: θ</div>
            </div>
            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(75,85,99,0.3)' }}>
              <div style={{ color: '#22c55e', fontWeight: '500' }}>Exponential</div>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>Mean: 1/μ</div>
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
          onClick={() => alert("M/G/1 Model Help: Uses Pollaczek-Khinchine formula. Supports various service distributions. Enter required parameters for selected distribution.")}
        >
          Model Information
        </button>
      </div>
    </div>
  );
};

export default MG1;