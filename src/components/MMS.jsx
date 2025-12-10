import React, { useState } from 'react';
import '../css/queueing_model.css';

const MMS = () => {
    const [numServers, setNumServers] = useState('2');
    const [meanInterarrival, setMeanInterarrival] = useState('2');
    const [meanService, setMeanService] = useState('1.8');
    const [interarrivalType, setInterarrivalType] = useState('Exponential');
    const [serviceType, setServiceType] = useState('Exponential');
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');

    // Helper function to calculate factorial
    const factorial = (n) => {
        return n <= 1 ? 1 : n * factorial(n - 1);
    };

    const calculateMetrics = () => {
        let lamb, meu;
        
        // Determine lambda based on interarrivalType
        if (interarrivalType === 'Poisson' || interarrivalType === 'Exponential') {
            lamb = 1 / parseFloat(meanInterarrival);
        }
        
        if (serviceType === 'Exponential' || serviceType === 'Poisson') {
            meu = 1 / parseFloat(meanService);
        }

        const S = parseInt(numServers); // Number of servers

        if (isNaN(lamb) || isNaN(meu) || isNaN(S) || S <= 0) {
            setError("Please enter valid positive numbers for all fields.");
            setResult(null);
            return;
        }

        const rho = lamb / (S * meu); // Utilization rate (rho)
        if (rho >= 1) {
            setError("Utilization (rho) cannot be greater than or equal to 1.");
            setResult(null);
            return;
        }

        // Corrected calculation for P0
        let P0_inv = 0;
        for (let k = 0; k < S; k++) {
            P0_inv += ((S * rho) ** k) / factorial(k);
        }
        P0_inv += ((S * rho) ** S) / (factorial(S) * (1 - rho));
        const P0 = 1 / P0_inv;

        // Calculating metrics
        const Lq = P0 * (((lamb / meu) ** S * rho) / (factorial(S) * (1 - rho) ** 2));
        const Wq = Lq / lamb; // Average wait in queue
        const Ws = Wq + (1 / meu); // Average time spent in the system
        const Ls = lamb * Ws; // Average number of customers in the system
        const idle = 1 - rho; // Proportion of time server is idle

        // Setting results
        setResult({
            P0,
            Lq,
            Wq,
            Ws,
            Ls,
            idle,
            rho,
        });
        setError(''); // Clear previous errors
    };

    const resetForm = () => {
        setNumServers('2');
        setMeanInterarrival('2');
        setMeanService('1.8');
        setInterarrivalType('Exponential');
        setServiceType('Exponential');
        setResult(null);
        setError('');
    };

    return (
        <div className="model-container animate-fadeIn">
            {/* Background Effect */}
            <div className="model-bg-effect"></div>
            
            {/* Header */}
            <div className="model-header">
                <div className="model-badge">
                    <div className="model-badge-dot"></div>
                    <span className="model-badge-text">M/M/S Queue Calculator</span>
                </div>
                
                <h1 className="model-title">M/M/S Queue Model</h1>
                
                <p className="model-subtitle">
                    Multiple server queue with Poisson arrivals and exponential service times
                </p>
            </div>

            {/* Main Content */}
            <div className="model-content animate-slideUp">
                {/* Input Section */}
                <div className="input-section">
                    <h2 className="section-title">Input Parameters</h2>
                    
                    <div className="input-grid">
                        {/* Number of Servers */}
                        <div className="input-group">
                            <label className="input-label">Number of Servers (S)</label>
                            <input
                                type="number"
                                className="input-field"
                                value={numServers}
                                onChange={(e) => setNumServers(e.target.value)}
                                min="1"
                                placeholder="e.g., 2"
                                step="1"
                            />
                        </div>
                        
                        {/* Interarrival Distribution */}
                        <div className="input-group">
                            <label className="input-label">Interarrival Distribution</label>
                            <select
                                className="input-field"
                                value={interarrivalType}
                                onChange={(e) => setInterarrivalType(e.target.value)}
                            >
                                <option value="Exponential">Exponential</option>
                                <option value="Poisson">Poisson</option>
                            </select>
                        </div>
                        
                        {/* Mean Interarrival Time */}
                        <div className="input-group">
                            <label className="input-label">Mean Interarrival Time</label>
                            <input
                                type="number"
                                className="input-field"
                                value={meanInterarrival}
                                onChange={(e) => setMeanInterarrival(e.target.value)}
                                placeholder="e.g., 2"
                                step="0.1"
                                min="0.1"
                            />
                        </div>
                        
                        {/* Service Distribution */}
                        <div className="input-group">
                            <label className="input-label">Service Distribution</label>
                            <select
                                className="input-field"
                                value={serviceType}
                                onChange={(e) => setServiceType(e.target.value)}
                            >
                                <option value="Exponential">Exponential</option>
                            </select>
                        </div>
                        
                        {/* Mean Service Time */}
                        <div className="input-group">
                            <label className="input-label">Mean Service Time</label>
                            <input
                                type="number"
                                className="input-field"
                                value={meanService}
                                onChange={(e) => setMeanService(e.target.value)}
                                placeholder="e.g., 1.8"
                                step="0.1"
                                min="0.1"
                            />
                        </div>
                        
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
                                        {meanInterarrival ? (1/parseFloat(meanInterarrival)).toFixed(3) : '0'} customers/time
                                    </span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px' }}>
                                    <span style={{ color: '#93c5fd' }}>Service Rate (μ):</span>
                                    <span style={{ color: 'white', fontWeight: '500' }}>
                                        {meanService ? (1/parseFloat(meanService)).toFixed(3) : '0'} customers/time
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
                                <div className="result-value">{result.P0.toFixed(4)}</div>
                                <div className="result-label">P₀ (System Empty)</div>
                            </div>
                            
                            <div className="result-card">
                                <div className="result-value">{result.Ls.toFixed(3)}</div>
                                <div className="result-label">Customers in System (Lₛ)</div>
                            </div>
                            
                            <div className="result-card">
                                <div className="result-value">{result.Ws.toFixed(3)}</div>
                                <div className="result-label">Time in System (Wₛ)</div>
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
                                <div className="result-value">{numServers}</div>
                                <div className="result-label">Servers (S)</div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Formula Section */}
                <div className="formula-section">
                    <h3 className="formula-title">M/M/S Formulas</h3>
                    <div className="formula-box">
                        ρ = λ/(Sμ) | P₀ = [Σₖ₌₀ˢ⁻¹ (Sρ)ᵏ/k! + (Sρ)ˢ/(S!(1-ρ))]⁻¹
                    </div>
                    <div className="formula-box" style={{ marginTop: '10px' }}>
                        Lq = P₀ * ((λ/μ)ˢ * ρ) / (S! * (1-ρ)²) | Wq = Lq/λ | Ws = Wq + 1/μ | Ls = λWs
                    </div>
                    <p style={{ color: '#9ca3af', fontSize: '14px', marginTop: '10px' }}>
                        Where: λ = arrival rate, μ = service rate, S = servers, ρ = utilization
                    </p>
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
                    onClick={() => alert("M/M/S Model Help: Enter number of servers, mean interarrival and service times. The system calculates queue performance metrics for multiple servers.")}
                >
                    Model Information
                </button>
            </div>
        </div>
    );
};

export default MMS;