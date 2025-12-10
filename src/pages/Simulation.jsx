import React from 'react'
import { useNavigate } from 'react-router-dom'
import '../css/simulation.css'

export default function Simulation() {
  const navigate = useNavigate();

  const simulationModels = [
    {
      id: "mmSimulate",
      name: "M/M/S",
      fullName: "Multiple Server Poisson Queue",
      description: "Simulate queueing systems with Poisson arrivals and exponential service times",
      icon: "📈",
      difficulty: "Standard"
    },
    {
      id: "MG",
      name: "M/G/S",
      fullName: "General Service Time Queue",
      description: "Simulate systems with Poisson arrivals and general service time distributions",
      icon: "⚙️",
      difficulty: "Advanced"
    },
    {
      id: "GG",
      name: "G/G/S",
      fullName: "General Queueing System",
      description: "Complete general queueing system simulation with any arrival and service patterns",
      icon: "🔬",
      difficulty: "Expert"
    },
    // {
    //   id: "GM",
    //   name: "G/M/S",
    //   fullName: "General Arrivals Poisson Service",
    //   description: "Simulate systems with general arrivals and exponential service times",
    //   icon: "🎯",
    //   difficulty: "Advanced"
    // }
  ];

  const simulationMetrics = [
    {
      metric: "Waiting Time",
      description: "Average time customers spend waiting"
    },
    {
      metric: "Queue Length",
      description: "Average number of customers in queue"
    },
    {
      metric: "Utilization",
      description: "Server utilization percentage"
    },
    {
      metric: "Throughput",
      description: "Customers served per time unit"
    }
  ];

  return (
    <div className="simulation-container animate-fadeIn">
      {/* Background Effect */}
      <div className="simulation-bg-effect"></div>
      
      {/* Header */}
      <div className="simulation-header">
        <div className="simulation-badge">
          <div className="simulation-badge-dot"></div>
          <span className="simulation-badge-text">Discrete Event Simulation</span>
        </div>
        
        <h1 className="simulation-title">Simulation Tools</h1>
        
        <p className="simulation-subtitle">
          Select a simulation model to analyze system behavior through discrete event simulation
        </p>
      </div>

      {/* Models Grid */}
      <div className="simulation-grid animate-slideUp">
        {simulationModels.map((model) => (
          <div 
            key={model.id} 
            className="simulation-card"
            onClick={() => navigate(`/${model.id}`)}
          >
            <div className="simulation-card-glow"></div>
            
            <div className="simulation-card-content">
              {/* Card Header */}
              <div className="simulation-card-header">
                <div className="simulation-card-icon">
                  {model.icon}
                </div>
                <span className="simulation-card-difficulty">{model.difficulty}</span>
              </div>
              
              {/* Card Body */}
              <div className="simulation-card-name">
                <h3 className="simulation-card-title">{model.name}</h3>
                <span className="simulation-card-arrow">→</span>
              </div>
              
              <p className="simulation-card-fullname">{model.fullName}</p>
              
              <p className="simulation-card-desc">{model.description}</p>
              
              {/* Button */}
              <button className="simulation-card-button">
                Start Simulation
              </button>
              
              {/* Hover Indicator */}
              <div className="simulation-card-indicator"></div>
            </div>
          </div>
        ))}
      </div>
<br />
      {/* Info Section */}
      <div className="simulation-info">
        <h3 className="simulation-info-title">Simulation Metrics</h3>
        
        <p className="simulation-info-text">
          Our simulation tools provide comprehensive analysis of queueing systems including 
          performance metrics, statistical analysis, and optimization recommendations.
        </p>
        
        <div className="simulation-legend">
          {simulationMetrics.map((item, index) => (
            <div key={index} className="simulation-legend-item">
              <div className="simulation-legend-symbol">{item.metric.charAt(0)}</div>
              <div className="simulation-legend-label">{item.metric}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="simulation-navigation">
        <button 
          className="simulation-btn simulation-btn-back"
          onClick={() => navigate("/")}
        >
          ← Back to Home
        </button>
        
        <button 
          className="simulation-btn simulation-btn-help"
          onClick={() => alert("Help documentation will open soon!")}
        >
          Simulation Guide
        </button>
      </div>
    </div>
  )
}