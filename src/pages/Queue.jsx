import React from "react";
import { useNavigate } from "react-router-dom";
import  "../css/queue.css";

export default function Queue() {
  const navigate = useNavigate();

  const queueModels = [
    {
      id: "mm1",
      name: "M/M/1",
      fullName: "Single Server Queue",
      description: "Poisson arrivals, exponential service, single server",
      icon: "🚀",
      difficulty: "Beginner"
    },
    {
      id: "mms",
      name: "M/M/s",
      fullName: "Multiple Server Queue",
      description: "Poisson arrivals, exponential service, multiple servers",
      icon: "📊",
      difficulty: "Intermediate"
    },
    {
      id: "mg1",
      name: "M/G/1",
      fullName: "Single Server General",
      description: "Poisson arrivals, general service time, single server",
      icon: "⚙️",
      difficulty: "Intermediate"
    },
    {
      id: "mgs",
      name: "M/G/s",
      fullName: "Multiple Server General",
      description: "Poisson arrivals, general service time, multiple servers",
      icon: "🔧",
      difficulty: "Advanced"
    },
    {
      id: "gg1",
      name: "G/G/1",
      fullName: "General Single Server",
      description: "General arrivals, general service time, single server",
      icon: "🎯",
      difficulty: "Advanced"
    },
    {
      id: "ggs",
      name: "G/G/s",
      fullName: "General Multiple Server",
      description: "General arrivals, general service time, multiple servers",
      icon: "🛡️",
      difficulty: "Expert"
    }
  ];

  return (
    <div className="queue-container animate-fadeIn">
      {/* Background Effect */}
      <div className="queue-bg-effect"></div>
      
      {/* Header */}
      <div className="queue-header">
        <div className="queue-badge">
          <div className="queue-badge-dot"></div>
          <span className="queue-badge-text">Queuing Theory Calculator</span>
        </div>
        
        <h1 className="queue-title">Queue Models</h1>
        
        <p className="queue-subtitle">
          Select a queuing model to analyze waiting lines, service times, and system performance
        </p>
      </div>

      {/* Models Grid */}
      <div className="queue-grid animate-slideUp">
        {queueModels.map((model) => (
          <div 
            key={model.id} 
            className="queue-card"
            onClick={() => navigate(`/${model.id}`)}
          >
            <div className="queue-card-glow"></div>
            
            <div className="queue-card-content">
              {/* Card Header */}
              <div className="queue-card-header">
                <div className="queue-card-icon">
                  {model.icon}
                </div>
                <span className="queue-card-difficulty">{model.difficulty}</span>
              </div>
              
              {/* Card Body */}
              <div className="queue-card-name">
                <h3 className="queue-card-title">{model.name}</h3>
                <span className="queue-card-arrow">→</span>
              </div>
              
              <p className="queue-card-fullname">{model.fullName}</p>
              
              <p className="queue-card-desc">{model.description}</p>
              
              {/* Button */}
              <button className="queue-card-button">
                Analyze Model
              </button>
              
              {/* Hover Indicator */}
              <div className="queue-card-indicator"></div>
            </div>
          </div>
        ))}
      </div>

      {/* Info Section */}
      <div className="queue-info">
        <h3 className="queue-info-title">About Queuing Models</h3>
        
        <p className="queue-info-text">
          Queuing theory helps analyze waiting lines and optimize service systems. 
          Each model represents different arrival patterns, service times, and server configurations.
        </p>
        
        <div className="queue-legend">
          <div className="queue-legend-item">
            <div className="queue-legend-symbol">M</div>
            <div className="queue-legend-label">Markovian/Poisson</div>
          </div>
          
          <div className="queue-legend-item">
            <div className="queue-legend-symbol">G</div>
            <div className="queue-legend-label">General Distribution</div>
          </div>
          
          <div className="queue-legend-item">
            <div className="queue-legend-symbol">s</div>
            <div className="queue-legend-label">Servers Count</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="queue-navigation">
        <button 
          className="queue-btn queue-btn-back"
          onClick={() => navigate("/")}
        >
          ← Back to Home
        </button>
        
        <button className="queue-btn queue-btn-help">
          Need Help?
        </button>
      </div>
    </div>
  );
}