import React, { useState } from "react";
import '../css/queueing_model.css';
const GG1 = () => {
  // State variables for user inputs
  const [interArrivalDistribution, setInterArrivalDistribution] = useState("gamma");
  const [serviceDistribution, setServiceDistribution] = useState("normal");
  const [meanInterArrival, setMeanInterArrival] = useState("10");
  const [varianceInterArrival, setVarianceInterArrival] = useState("20");
  const [meanService, setMeanService] = useState("8");
  const [varianceService, setVarianceService] = useState("25");
  const [minInterArrival, setMinInterArrival] = useState("10");
  const [maxInterArrival, setMaxInterArrival] = useState("20");
  const [minService, setMinService] = useState("");
  const [maxService, setMaxService] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const calculateQueueMetrics = () => {
    try {
      let lamda, mu, Ca2, Cs2;

      // Inter-arrival distribution calculation
      if (interArrivalDistribution === "uniform") {
        const min = parseFloat(minInterArrival);
        const max = parseFloat(maxInterArrival);
        if (min >= max) {
          setError("Minimum inter-arrival time must be less than maximum.");
          return;
        }
        lamda = 2 / (min + max);
        Ca2 = Math.pow(max - min, 2) / 12 / Math.pow((max + min) / 2, 2);
      } else if (interArrivalDistribution === "exponential") {
        lamda = 1 / parseFloat(meanInterArrival);
        let variance = Math.pow(parseFloat(meanInterArrival), 2);
        Ca2 = variance / Math.pow((1 / lamda), 2);
      } else if (interArrivalDistribution === "poisson") {
        lamda = 1 / parseFloat(meanInterArrival);
        let variance = parseFloat(meanInterArrival);
        Ca2 = variance / Math.pow((1 / lamda), 2);
      } else { // gamma or normal
        lamda = 1 / parseFloat(meanInterArrival);
        Ca2 = parseFloat(varianceInterArrival) / Math.pow(1 / lamda, 2);
      }

      // Service distribution calculation
      if (serviceDistribution === "uniform") {
        const min = parseFloat(minService);
        const max = parseFloat(maxService);
        if (min >= max) {
          setError("Minimum service time must be less than maximum.");
          return;
        }
        mu = 2 / (min + max);
        Cs2 = Math.pow(max - min, 2) / 12 / Math.pow((max + min) / 2, 2);
      } else if (serviceDistribution === "exponential") {
        mu = 1 / parseFloat(meanService);
        let variance = Math.pow(parseFloat(meanService), 2);
        Cs2 = variance / Math.pow((1 / mu), 2);
      } else if (serviceDistribution === "poisson") {
        mu = 1 / parseFloat(meanService);
        let variance = parseFloat(meanService);
        Cs2 = variance / Math.pow((1 / mu), 2);
      } else { // gamma or normal
        mu = 1 / parseFloat(meanService);
        Cs2 = parseFloat(varianceService) / Math.pow(1 / mu, 2);
      }

      if (lamda <= 0 || mu <= 0) {
        setError("Mean inter-arrival and service times must be positive.");
        return;
      }

      const rho = lamda / mu;
      if (rho >= 1) {
        setError("System is overloaded (ρ ≥ 1). Infinite queue and wait times expected.");
        return;
      }

      // G/G/1 approximation formula
      const Lq = (Math.pow(rho, 2) * (1 + Cs2) * (Ca2 + Math.pow(rho, 2) * Cs2)) /
        (2 * (1 - rho) * (1 + Math.pow(rho, 2) * Cs2));
      const Wq = Lq / lamda;
      const Ws = Wq + 1 / mu;
      const Ls = lamda * Ws;
      const idle = 1 - rho;

      // Set results
      setResult({
        rho,
        Ca2,
        Cs2,
        Lq,
        Wq,
        Ws,
        Ls,
        idle,
      });
      setError(null);
    } catch (err) {
      setError("Error in calculation. Please check your input values.");
    }
  };

  const resetForm = () => {
    setInterArrivalDistribution("gamma");
    setServiceDistribution("normal");
    setMeanInterArrival("10");
    setVarianceInterArrival("20");
    setMeanService("8");
    setVarianceService("25");
    setMinInterArrival("10");
    setMaxInterArrival("20");
    setMinService("");
    setMaxService("");
    setResult(null);
    setError(null);
  };

  // Render inter-arrival inputs based on distribution
  const renderInterArrivalInputs = () => {
    switch (interArrivalDistribution) {
      case "gamma":
      case "normal":
        return (
          <>
            <div className="input-group">
              <label className="input-label">Mean Inter-arrival</label>
              <input
                type="number"
                className="input-field"
                value={meanInterArrival}
                onChange={(e) => setMeanInterArrival(e.target.value)}
                step="0.1"
                min="0.1"
                placeholder="e.g., 10"
              />
            </div>
            <div className="input-group">
              <label className="input-label">Variance Inter-arrival</label>
              <input
                type="number"
                className="input-field"
                value={varianceInterArrival}
                onChange={(e) => setVarianceInterArrival(e.target.value)}
                step="0.1"
                min="0"
                placeholder="e.g., 20"
              />
            </div>
          </>
        );
      case "uniform":
        return (
          <>
            <div className="input-group">
              <label className="input-label">Min Inter-arrival</label>
              <input
                type="number"
                className="input-field"
                value={minInterArrival}
                onChange={(e) => setMinInterArrival(e.target.value)}
                step="0.1"
                min="0.1"
                placeholder="e.g., 5"
              />
            </div>
            <div className="input-group">
              <label className="input-label">Max Inter-arrival</label>
              <input
                type="number"
                className="input-field"
                value={maxInterArrival}
                onChange={(e) => setMaxInterArrival(e.target.value)}
                step="0.1"
                min="0.1"
                placeholder="e.g., 15"
              />
            </div>
          </>
        );
      case "exponential":
      case "poisson":
        return (
          <div className="input-group">
            <label className="input-label">Mean Inter-arrival</label>
            <input
              type="number"
              className="input-field"
              value={meanInterArrival}
              onChange={(e) => setMeanInterArrival(e.target.value)}
              step="0.1"
              min="0.1"
              placeholder="e.g., 10"
            />
          </div>
        );
      default:
        return null;
    }
  };

  // Render service inputs based on distribution
  const renderServiceInputs = () => {
    switch (serviceDistribution) {
      case "gamma":
      case "normal":
        return (
          <>
            <div className="input-group">
              <label className="input-label">Mean Service Time</label>
              <input
                type="number"
                className="input-field"
                value={meanService}
                onChange={(e) => setMeanService(e.target.value)}
                step="0.1"
                min="0.1"
                placeholder="e.g., 8"
              />
            </div>
            <div className="input-group">
              <label className="input-label">Variance Service</label>
              <input
                type="number"
                className="input-field"
                value={varianceService}
                onChange={(e) => setVarianceService(e.target.value)}
                step="0.1"
                min="0"
                placeholder="e.g., 25"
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
                value={minService}
                onChange={(e) => setMinService(e.target.value)}
                step="0.1"
                min="0.1"
                placeholder="e.g., 5"
              />
            </div>
            <div className="input-group">
              <label className="input-label">Max Service Time</label>
              <input
                type="number"
                className="input-field"
                value={maxService}
                onChange={(e) => setMaxService(e.target.value)}
                step="0.1"
                min="0.1"
                placeholder="e.g., 11"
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
              value={meanService}
              onChange={(e) => setMeanService(e.target.value)}
              step="0.1"
              min="0.1"
              placeholder="e.g., 8"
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
          <span className="model-badge-text">G/G/1 Queue Calculator</span>
        </div>
        
        <h1 className="model-title">G/G/1 Queue Model</h1>
        
        <p className="model-subtitle">
          General single server queue with arbitrary arrival and service distributions
        </p>
      </div>

      {/* Main Content */}
      <div className="model-content animate-slideUp">
        {/* Input Section */}
        <div className="input-section">
          <h2 className="section-title">Input Parameters</h2>
          
          <div className="input-grid">
            {/* Inter-arrival Distribution */}
            <div className="input-group">
              <label className="input-label">Arrival Distribution</label>
              <select
                className="input-field"
                value={interArrivalDistribution}
                onChange={(e) => setInterArrivalDistribution(e.target.value)}
              >
                <option value="gamma">Gamma</option>
                <option value="uniform">Uniform</option>
                <option value="normal">Normal</option>
                <option value="poisson">Poisson</option>
                <option value="exponential">Exponential</option>
              </select>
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
            
            {/* Fixed Server Count */}
            <div className="input-group">
              <label className="input-label">Servers</label>
              <div style={{
                padding: '14px',
                background: 'rgba(0, 0, 0, 0.3)',
                border: '1px solid rgba(75, 85, 99, 0.5)',
                borderRadius: '10px',
                color: '#22c55e',
                fontWeight: '500'
              }}>
                1 (Fixed for G/G/1)
              </div>
            </div>
            
            {/* Dynamic Inter-arrival Inputs */}
            {renderInterArrivalInputs()}
            
            {/* Dynamic Service Inputs */}
            {renderServiceInputs()}
            
            {/* System Info */}
            <div className="input-group" style={{ gridColumn: 'span 2' }}>
              <div style={{
                background: 'linear-gradient(135deg, rgba(234, 88, 12, 0.1), rgba(0, 0, 0, 0.3))',
                border: '1px solid rgba(234, 88, 12, 0.3)',
                borderRadius: '10px',
                padding: '15px',
                marginTop: '10px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#fdba74' }}>Arrival Rate (λ):</span>
                  <span style={{ color: 'white', fontWeight: '500' }}>
                    {meanInterArrival ? (1/parseFloat(meanInterArrival)).toFixed(3) : 'N/A'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px' }}>
                  <span style={{ color: '#fdba74' }}>Service Rate (μ):</span>
                  <span style={{ color: 'white', fontWeight: '500' }}>
                    {meanService ? (1/parseFloat(meanService)).toFixed(3) : 'N/A'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px' }}>
                  <span style={{ color: '#fdba74' }}>Utilization (ρ):</span>
                  <span style={{ color: 'white', fontWeight: '500' }}>
                    {meanInterArrival && meanService ? 
                      ((1/parseFloat(meanInterArrival))/(1/parseFloat(meanService))).toFixed(3) : 'N/A'}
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
              onClick={calculateQueueMetrics}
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
                <div className="result-value">{result.Ls.toFixed(3)}</div>
                <div className="result-label">Customers in System (Ls)</div>
              </div>
              
              <div className="result-card">
                <div className="result-value">{result.Ws.toFixed(3)}</div>
                <div className="result-label">Time in System (Ws)</div>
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
                <div className="result-value">{(result.rho * 100).toFixed(1)}%</div>
                <div className="result-label">Utilization (ρ)</div>
              </div>
              
              <div className="result-card">
                <div className="result-value">{(result.idle * 100).toFixed(1)}%</div>
                <div className="result-label">Idle Time</div>
              </div>
              
              <div className="result-card">
                <div className="result-value">1</div>
                <div className="result-label">Servers</div>
              </div>
              
              <div className="result-card">
                <div className="result-value">{result.Ca2.toFixed(3)}</div>
                <div className="result-label">Cₐ² (Arrival Var.)</div>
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
          <h3 className="formula-title">G/G/1 Approximation Formula</h3>
          <div className="formula-box">
            Lq = [ρ²(1+Cs²)(Ca²+ρ²Cs²)] / [2(1-ρ)(1+ρ²Cs²)]
          </div>
          <div className="formula-box" style={{ marginTop: '10px' }}>
            Wq = Lq/λ | Ws = Wq + 1/μ | Ls = λWs
          </div>
          <p style={{ color: '#9ca3af', fontSize: '14px', marginTop: '10px' }}>
            Where: ρ = λ/μ, Cₐ² = Var(Interarrival)/(Mean Interarrival)², Cₛ² = Var(Service)/(Mean Service)²
          </p>
        </div>

        {/* Distribution Info */}
        <div className="formula-section">
          <h3 className="formula-title">Distribution Parameters</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(75,85,99,0.3)' }}>
              <div style={{ color: '#22c55e', fontWeight: '500' }}>Gamma/Normal</div>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>Requires: μ, σ²</div>
            </div>
            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(75,85,99,0.3)' }}>
              <div style={{ color: '#22c55e', fontWeight: '500' }}>Uniform</div>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>Requires: min, max</div>
            </div>
            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(75,85,99,0.3)' }}>
              <div style={{ color: '#22c55e', fontWeight: '500' }}>Exponential</div>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>C² = 1, Requires: μ</div>
            </div>
            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(75,85,99,0.3)' }}>
              <div style={{ color: '#22c55e', fontWeight: '500' }}>Poisson</div>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>C² = 1, Requires: μ</div>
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
          onClick={() => alert("G/G/1 Model Help: Uses approximation formula for general distributions. Supports various arrival and service distributions with different parameters.")}
        >
          Model Information
        </button>
      </div>
    </div>
  );
};

export default GG1;