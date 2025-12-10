import React, { useState } from 'react';
import '../css/queueing_model.css';

const MM1 = () => {
    const [meanInterarrival, setMeanInterarrival] = useState('10');
    const [meanService, setMeanService] = useState('8');
    const [interarrivalType, setInterarrivalType] = useState('Exponential');
    const [serviceType, setServiceType] = useState('Exponential');
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');

    const calculateMetrics = () => {
        if (!meanInterarrival || !meanService) {
            setError("Both mean interarrival time and mean service time must be provided.");
            setResult(null);
            return;
        }

        let lam, meu;

        if (interarrivalType === 'Poisson' || interarrivalType === 'Exponential') {
            lam = 1 / parseFloat(meanInterarrival);
        }
        
        if (serviceType === 'Exponential' || serviceType === 'Poisson') {
            meu = 1 / parseFloat(meanService);
        }

        // Utilization calculation
        const rho = lam / meu; // Utilization rate (rho)

        if (rho >= 1) {
            setError("Utilization (rho) cannot be greater than or equal to 1.  " + rho.toFixed(3) + "  lam: " + lam.toFixed(3) + "  meu: " + meu.toFixed(3));
            setResult(null);
            return;
        }

        // Calculating metrics
        const Lq = (rho ** 2) / (1 - rho); // Average number of customers in queue
        const Wq = Lq / lam; // Average wait time in queue
        const Ws = Wq + (1 / meu); // Average time spent in the system
        const Ls = Ws * lam; // Average number of customers in the system
        const idle = 1 - rho; // Proportion of time server is idle

        // Setting results
        setResult({
            Lq,
            Wq,
            Ws,
            Ls,
            idle,
            rho,
        });
        setError('');
    };

    const resetForm = () => {
        setMeanInterarrival('10');
        setMeanService('8');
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
                    <span className="model-badge-text">M/M/1 Queue Calculator</span>
                </div>
                
                <h1 className="model-title">M/M/1 Queue Model</h1>
                
                <p className="model-subtitle">
                    Single server queue with Poisson arrivals and exponential service times
                </p>
            </div>

            {/* Main Content */}
            <div className="model-content animate-slideUp">
                {/* Input Section */}
                <div className="input-section">
                    <h2 className="section-title">Input Parameters</h2>
                    
                    <div className="input-grid">
                        {/* Interarrival Time */}
                        <div className="input-group">
                            <label className="input-label">Interarrival Time Distribution</label>
                            <select
                                className="input-field"
                                value={interarrivalType}
                                onChange={(e) => setInterarrivalType(e.target.value)}
                            >
                                <option value="Exponential">Exponential</option>
                                <option value="Poisson">Poisson</option>
                            </select>
                        </div>
                        
                        <div className="input-group">
                            <label className="input-label">Mean Interarrival Time</label>
                            <input 
                                type="number" 
                                className="input-field"
                                value={meanInterarrival} 
                                onChange={(e) => setMeanInterarrival(e.target.value)}
                                placeholder="e.g., 10"
                                step="0.1"
                                min="0.1"
                            />
                        </div>
                        
                        {/* Service Time */}
                        <div className="input-group">
                            <label className="input-label">Service Time Distribution</label>
                            <select
                                className="input-field"
                                value={serviceType}
                                onChange={(e) => setServiceType(e.target.value)}
                            >
                                <option value="Exponential">Exponential</option>
                            </select>
                        </div>
                        
                        <div className="input-group">
                            <label className="input-label">Mean Service Time</label>
                            <input 
                                type="number" 
                                className="input-field"
                                value={meanService} 
                                onChange={(e) => setMeanService(e.target.value)}
                                placeholder="e.g., 8"
                                step="0.1"
                                min="0.1"
                            />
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
                                <div className="result-value">{(result.idle * 100).toFixed(1)}%</div>
                                <div className="result-label">Server Idle Time</div>
                            </div>
                            
                            <div className="result-card">
                                <div className="result-value">{(result.rho * 100).toFixed(1)}%</div>
                                <div className="result-label">Server Utilization (ρ)</div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Formula Section */}
                <div className="formula-section">
                    <h3 className="formula-title">M/M/1 Formulas</h3>
                    <div className="formula-box">
                        ρ = λ/μ | Ls = λ/(μ-λ) | Ws = 1/(μ-λ) | Lq = ρ²/(1-ρ) | Wq = ρ/(μ-λ)
                    </div>
                    <p style={{ color: '#9ca3af', fontSize: '14px', marginTop: '10px' }}>
                        Where: λ = arrival rate, μ = service rate, ρ = utilization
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
                    onClick={() => alert("M/M/1 Model Help: Enter mean interarrival and service times. The system calculates queue performance metrics.")}
                >
                    Model Information
                </button>
            </div>
        </div>
    );
};

export default MM1;