import React, { useState } from "react";
import { useNavigate } from 'react-router-dom';

function MGSimulate() {
  const navigate = useNavigate();
  const [arrivalDistribution, setArrivalDistribution] = useState('Uniform');
  const [serviceDistribution, setServiceDistribution] = useState('Normal');
  const [numServers, setNumServers] = useState('1');
  const [arrivalRate, setArrivalRate] = useState('5');
  const [serviceRate, setServiceRate] = useState('6');
  const [loading, setLoading] = useState(false);

  const handleSubmit = () => {
    setLoading(true);
    
    // Animation effect before navigation
    setTimeout(() => {
      console.log(`Selected Arrival: ${arrivalDistribution}, Service: ${serviceDistribution}`);

      if (arrivalDistribution === 'Normal' && serviceDistribution === 'Normal') {
        navigate('/GG_with_norm_norm'); 
      } 
      else if (arrivalDistribution === 'Normal' && serviceDistribution === 'Uniform') {
        navigate('/GG_with_norm_uni');
      } 
      else if (arrivalDistribution === 'Uniform' && serviceDistribution === 'Uniform') {
        navigate('/GG_with_uni_uni');
      } 
      else if (arrivalDistribution === 'Uniform' && serviceDistribution === 'Normal') {
        navigate('/GG_with_uni_norm');
      } 
      else {
        setLoading(false);
        alert(`Route for ${arrivalDistribution}/${serviceDistribution} not configured`);
      }
    }, 800);
  };

  const resetForm = () => {
    setArrivalDistribution('Uniform');
    setServiceDistribution('Normal');
    setNumServers('1');
    setArrivalRate('5');
    setServiceRate('6');
  };

  const utilization = arrivalRate && serviceRate && numServers 
    ? (arrivalRate / (numServers * serviceRate)).toFixed(3)
    : '0.000';

  return (
    <div style={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '40px 20px',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{ 
        maxWidth: '600px', 
        margin: '0 auto',
        background: 'rgba(255, 255, 255, 0.95)',
        borderRadius: '20px',
        padding: '40px',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
        animation: 'slideUp 0.8s ease-out'
      }}>
        <h1 style={{ 
          marginBottom: '30px', 
          color: '#333',
          textAlign: 'center',
          background: 'linear-gradient(90deg, #667eea, #764ba2)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontSize: '2.5rem',
          fontWeight: '700'
        }}>
          G/G/S Simulation Setup
        </h1>
        
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '20px',
          marginBottom: '30px'
        }}>
          <div style={{ animation: 'fadeIn 0.6s ease-out 0.2s both' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '8px',
              fontWeight: '600',
              color: '#555'
            }}>
              Number of Servers:
            </label>
            <input
              type="number"
              value={numServers}
              onChange={(e) => setNumServers(e.target.value)}
              min="1"
              style={{
                width: '100%',
                padding: '12px 15px',
                border: '2px solid #e0e0e0',
                borderRadius: '10px',
                fontSize: '16px',
                transition: 'all 0.3s ease',
                outline: 'none'
              }}
              onFocus={(e) => e.target.style.borderColor = '#667eea'}
              onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
            />
          </div>

          <div style={{ animation: 'fadeIn 0.6s ease-out 0.3s both' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '8px',
              fontWeight: '600',
              color: '#555'
            }}>
              Arrival Rate (λ):
            </label>
            <input
              type="number"
              value={arrivalRate}
              onChange={(e) => setArrivalRate(e.target.value)}
              min="0.1"
              step="0.1"
              style={{
                width: '100%',
                padding: '12px 15px',
                border: '2px solid #e0e0e0',
                borderRadius: '10px',
                fontSize: '16px',
                transition: 'all 0.3s ease',
                outline: 'none'
              }}
              onFocus={(e) => e.target.style.borderColor = '#667eea'}
              onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
            />
          </div>

          <div style={{ animation: 'fadeIn 0.6s ease-out 0.4s both' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '8px',
              fontWeight: '600',
              color: '#555'
            }}>
              Service Rate (μ):
            </label>
            <input
              type="number"
              value={serviceRate}
              onChange={(e) => setServiceRate(e.target.value)}
              min="0.1"
              step="0.1"
              style={{
                width: '100%',
                padding: '12px 15px',
                border: '2px solid #e0e0e0',
                borderRadius: '10px',
                fontSize: '16px',
                transition: 'all 0.3s ease',
                outline: 'none'
              }}
              onFocus={(e) => e.target.style.borderColor = '#667eea'}
              onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
            />
          </div>
        </div>

        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '20px',
          marginBottom: '30px'
        }}>
          <div style={{ animation: 'fadeIn 0.6s ease-out 0.5s both' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '8px',
              fontWeight: '600',
              color: '#555'
            }}>
              Arrival Distribution:
            </label>
            <select 
              value={arrivalDistribution} 
              onChange={(e) => setArrivalDistribution(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 15px',
                border: '2px solid #e0e0e0',
                borderRadius: '10px',
                fontSize: '16px',
                backgroundColor: 'white',
                transition: 'all 0.3s ease',
                outline: 'none',
                cursor: 'pointer'
              }}
              onFocus={(e) => e.target.style.borderColor = '#667eea'}
              onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
            >
              <option value="Normal">Normal</option>
              <option value="Uniform">Uniform</option>
            </select>
          </div>

          <div style={{ animation: 'fadeIn 0.6s ease-out 0.6s both' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '8px',
              fontWeight: '600',
              color: '#555'
            }}>
              Service Distribution:
            </label>
            <select 
              value={serviceDistribution} 
              onChange={(e) => setServiceDistribution(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 15px',
                border: '2px solid #e0e0e0',
                borderRadius: '10px',
                fontSize: '16px',
                backgroundColor: 'white',
                transition: 'all 0.3s ease',
                outline: 'none',
                cursor: 'pointer'
              }}
              onFocus={(e) => e.target.style.borderColor = '#667eea'}
              onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
            >
              <option value="Normal">Normal</option>
              <option value="Uniform">Uniform</option>
            </select>
          </div>
        </div>

        <div style={{ 
          display: 'flex',
          gap: '15px',
          marginTop: '20px'
        }}>
          <button 
            onClick={handleSubmit}
            disabled={loading}
            style={{
              flex: '2',
              padding: '15px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontSize: '18px',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontWeight: '600',
              transition: 'all 0.3s ease',
              opacity: loading ? 0.7 : 1,
              position: 'relative',
              overflow: 'hidden',
              animation: 'fadeIn 0.6s ease-out 0.8s both'
            }}
            onMouseEnter={(e) => !loading && (e.target.style.transform = 'translateY(-2px)')}
            onMouseLeave={(e) => !loading && (e.target.style.transform = 'translateY(0)')}
          >
            {loading ? (
              <>
                <span style={{ opacity: '0.7' }}>Starting Simulation...</span>
                <div style={{
                  position: 'absolute',
                  bottom: '0',
                  left: '0',
                  height: '3px',
                  background: 'linear-gradient(90deg, transparent, white, transparent)',
                  animation: 'loadingBar 1.5s infinite'
                }}></div>
              </>
            ) : 'Start Simulation'}
          </button>
          
          <button 
            onClick={resetForm}
            style={{
              flex: '1',
              padding: '15px',
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontSize: '16px',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              animation: 'fadeIn 0.6s ease-out 0.9s both'
            }}
            onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
            onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
          >
            Reset
          </button>
        </div>

        <div style={{ 
          marginTop: '30px',
          padding: '20px',
          background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
          borderRadius: '15px',
          color: 'white',
          animation: 'fadeIn 0.6s ease-out 1s both',
          boxShadow: '0 10px 30px rgba(79, 172, 254, 0.3)'
        }}>
          <p style={{ margin: '0 0 10px 0', fontWeight: '600' }}>
            📊 G/G/S Queue Information
          </p>
          <p style={{ margin: '0', opacity: '0.9', fontSize: '14px' }}>
            The G/G/S queue model represents a general arrival and service distribution with multiple servers. 
            This simulation allows you to explore different combinations of Normal and Uniform distributions 
            for arrival and service times.
          </p>
        </div>
      </div>

      <style>
        {`
          @keyframes slideUp {
            from {
              opacity: 0;
              transform: translateY(30px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          @keyframes fadeIn {
            from {
              opacity: 0;
            }
            to {
              opacity: 1;
            }
          }
          
          @keyframes loadingBar {
            0% {
              transform: translateX(-100%);
            }
            100% {
              transform: translateX(400%);
            }
          }
          
          input:focus, select:focus {
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
          }
          
          @media (max-width: 600px) {
            div[style*="max-width: 600px"] {
              padding: 25px;
            }
            
            h1 {
              font-size: 2rem;
            }
            
            div[style*="gridTemplateColumns"] {
              gridTemplateColumns: 1fr;
            }
          }
        `}
      </style>
    </div>
  );
}

export default MGSimulate;