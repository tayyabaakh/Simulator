import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../css/simulation.css'

export default function Simulation() {
  const navigate = useNavigate();

  const simulationOptions = [
    {
      id: "with-priority",
      name: "With Priority",
      description: "Simulate queueing systems with customer priority levels",
      icon: "🎯",
      route: "/GGS_with",
      difficulty: "Advanced",
      color: "from-purple-500 to-pink-500"
    },
    {
      id: "without-priority", 
      name: "Without Priority",
      description: "Simulate standard queueing systems (First-Come-First-Served)",
      icon: "📊",
      route: "/GGS_without",
      difficulty: "Standard",
      color: "from-blue-500 to-cyan-500"
    }
  ];

  return (
    <div className="model-container animate-fadeIn">
      {/* Background Effect */}
      <div className="model-bg-effect"></div>
      
      {/* Header */}
      <div className="model-header">
        <div className="model-badge">
          <div className="model-badge-dot"></div>
          <span className="model-badge-text">Queueing Simulation</span>
        </div>
        
        <h1 className="model-title">Simulation Models</h1>
        
        <p className="model-subtitle">
          Select a simulation type to analyze queue behavior through discrete event simulation
        </p>
      </div>

      {/* Simulation Options Grid */}
      <div className="model-content animate-slideUp">
        <div className="input-section">
          <h2 className="section-title">Choose Simulation Type</h2>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
            gap: '30px',
            marginTop: '30px'
          }}>
            {simulationOptions.map((option) => (
              <div 
                key={option.id}
                onClick={() => navigate(option.route)}
                style={{
                  background: 'linear-gradient(135deg, rgba(23, 23, 23, 0.8), rgba(10, 10, 10, 0.9))',
                  border: '1px solid rgba(75, 85, 99, 0.3)',
                  borderRadius: '16px',
                  padding: '30px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  position: 'relative',
                  overflow: 'hidden'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-5px)';
                  e.currentTarget.style.borderColor = option.id === 'with-priority' 
                    ? 'rgba(168, 85, 247, 0.5)' 
                    : 'rgba(59, 130, 246, 0.5)';
                  e.currentTarget.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.3)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.borderColor = 'rgba(75, 85, 99, 0.3)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                {/* Glow Effect */}
                <div style={{
                  position: 'absolute',
                  top: '0',
                  left: '0',
                  right: '0',
                  height: '4px',
                  background: option.id === 'with-priority'
                    ? 'linear-gradient(90deg, #8b5cf6, #ec4899)'
                    : 'linear-gradient(90deg, #3b82f6, #06b6d4)',
                  opacity: '0.7'
                }}></div>
                
                {/* Option Header */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '20px'
                }}>
                  <div style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '12px',
                    background: option.id === 'with-priority'
                      ? 'linear-gradient(135deg, #8b5cf6, #ec4899)'
                      : 'linear-gradient(135deg, #3b82f6, #06b6d4)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '28px'
                  }}>
                    {option.icon}
                  </div>
                  
                  <span style={{
                    padding: '6px 15px',
                    borderRadius: '50px',
                    fontSize: '12px',
                    fontWeight: '600',
                    background: 'linear-gradient(135deg, #262626, #1a1a1a)',
                    border: '1px solid rgba(75, 85, 99, 0.5)',
                    color: '#9ca3af'
                  }}>
                    {option.difficulty}
                  </span>
                </div>
                
                {/* Option Content */}
                <div>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginBottom: '8px'
                  }}>
                    <h3 style={{
                      fontSize: '1.75rem',
                      fontWeight: '700',
                      color: 'white',
                      margin: '0'
                    }}>
                      {option.name}
                    </h3>
                    <span style={{
                      color: '#9ca3af',
                      transition: 'all 0.3s ease'
                    }}>
                      →
                    </span>
                  </div>
                  
                  <p style={{
                    color: '#d1d5db',
                    lineHeight: '1.6',
                    marginBottom: '25px'
                  }}>
                    {option.description}
                  </p>
                  
                  <button style={{
                    width: '100%',
                    padding: '14px',
                    background: 'linear-gradient(135deg, #262626, #171717)',
                    border: '1px solid rgba(75, 85, 99, 0.5)',
                    borderRadius: '12px',
                    color: 'white',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = option.id === 'with-priority'
                      ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(0, 0, 0, 0.3))'
                      : 'linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(0, 0, 0, 0.3))';
                    e.target.style.borderColor = option.id === 'with-priority'
                      ? 'rgba(139, 92, 246, 0.5)'
                      : 'rgba(59, 130, 246, 0.5)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = 'linear-gradient(135deg, #262626, #171717)';
                    e.target.style.borderColor = 'rgba(75, 85, 99, 0.5)';
                  }}
                  >
                    Start Simulation
                  </button>
                </div>
                
                {/* Hover Indicator */}
                <div style={{
                  position: 'absolute',
                  bottom: '0',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '0',
                  height: '4px',
                  background: option.id === 'with-priority'
                    ? 'linear-gradient(90deg, transparent, #8b5cf6, transparent)'
                    : 'linear-gradient(90deg, transparent, #3b82f6, transparent)',
                  borderRadius: '2px 2px 0 0',
                  transition: 'width 0.5s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.width = '75%';
                }}
                onMouseLeave={(e) => {
                  e.target.style.width = '0';
                }}
                ></div>
              </div>
            ))}
          </div>
        </div>

        {/* Information Section */}
        <div className="formula-section">
          <h3 className="formula-title">Simulation Information</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
            <div style={{ 
              background: 'rgba(0,0,0,0.3)', 
              padding: '15px', 
              borderRadius: '10px',
              border: '1px solid rgba(75,85,99,0.3)'
            }}>
              <div style={{ color: '#8b5cf6', fontWeight: '500' }}>With Priority</div>
              <div style={{ fontSize: '14px', color: '#9ca3af', marginTop: '5px' }}>
                Multiple customer classes with different priorities
              </div>
            </div>
            <div style={{ 
              background: 'rgba(0,0,0,0.3)', 
              padding: '15px', 
              borderRadius: '10px',
              border: '1px solid rgba(75,85,99,0.3)'
            }}>
              <div style={{ color: '#3b82f6', fontWeight: '500' }}>Without Priority</div>
              <div style={{ fontSize: '14px', color: '#9ca3af', marginTop: '5px' }}>
                Standard First-Come-First-Served (FCFS) discipline
              </div>
            </div>
            <div style={{ 
              background: 'rgba(0,0,0,0.3)', 
              padding: '15px', 
              borderRadius: '10px',
              border: '1px solid rgba(75,85,99,0.3)'
            }}>
              <div style={{ color: '#22c55e', fontWeight: '500' }}>Discrete Event</div>
              <div style={{ fontSize: '14px', color: '#9ca3af', marginTop: '5px' }}>
                Event-driven simulation approach
              </div>
            </div>
            <div style={{ 
              background: 'rgba(0,0,0,0.3)', 
              padding: '15px', 
              borderRadius: '10px',
              border: '1px solid rgba(75,85,99,0.3)'
            }}>
              <div style={{ color: '#f59e0b', fontWeight: '500' }}>Performance Metrics</div>
              <div style={{ fontSize: '14px', color: '#9ca3af', marginTop: '5px' }}>
                Queue lengths, waiting times, utilization
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="model-navigation">
        <button 
          className="nav-button nav-button-back"
          onClick={() => navigate("/")}
        >
          ← Back to Home
        </button>
        
        <button 
          className="nav-button nav-button-help"
          onClick={() => alert("Simulation Help: Select between priority and non-priority queueing systems. Priority systems handle different customer classes with varying service priorities.")}
        >
          Simulation Guide
        </button>
      </div>
    </div>
  )
}