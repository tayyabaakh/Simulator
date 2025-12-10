import React, { useState } from "react";
import { useNavigate } from 'react-router-dom';

function MGSimulate() {
  const navigate = useNavigate();
  const [arrivalDistribution, setArrivalDistribution] = useState('Poisson');
  const [serviceDistribution, setServiceDistribution] = useState('Exponential');
  const [numServers, setNumServers] = useState('2');
  const [arrivalRate, setArrivalRate] = useState('4');
  const [serviceMean, setServiceMean] = useState('0.3');
  const [serviceVariance, setServiceVariance] = useState('0.05');
  const [loading, setLoading] = useState(false);

  const handleSubmit = () => {
    setLoading(true);
    
    // Animation effect before navigation
    setTimeout(() => {
      console.log(`Navigating with Arrival: ${arrivalDistribution}, Service: ${serviceDistribution}`);

      if (arrivalDistribution === 'Poisson' && serviceDistribution === 'Exponential') {
        navigate('/MMS_without_poisson_exp'); 
      } 
      else if (arrivalDistribution === 'Poisson' && serviceDistribution === 'Poisson') {
        navigate('/MMS_without_poisson_poisson');
      } 
      else if (arrivalDistribution === 'Exponential' && serviceDistribution === 'Poisson') {
        navigate('/MMS_without_exp_poisson');
      } 
      else if (arrivalDistribution === 'Exponential' && serviceDistribution === 'Exponential') {
        navigate('/MMS_without_exp_exp');
      } 
      else {
        setLoading(false);
        alert(`Route for ${arrivalDistribution}/${serviceDistribution} not configured`);
      }
    }, 800);
  };

  const resetForm = () => {
    setArrivalDistribution('Poisson');
    setServiceDistribution('Exponential');
    setNumServers('2');
    setArrivalRate('4');
    setServiceMean('0.3');
    setServiceVariance('0.05');
  };

  const serviceRate = serviceMean ? (1/parseFloat(serviceMean)).toFixed(3) : 'N/A';
  const utilization = arrivalRate && serviceMean && numServers 
    ? (arrivalRate / (numServers * (1/parseFloat(serviceMean)))).toFixed(3)
    : '0.000';

  return (
    <div style={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      padding: '40px 20px',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{ 
        maxWidth: '700px', 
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
          background: 'linear-gradient(90deg, #f093fb, #f5576c)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontSize: '2.5rem',
          fontWeight: '700'
        }}>
          M/G/S Simulation Setup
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
              Number of Servers (s):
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
              onFocus={(e) => e.target.style.borderColor = '#f5576c'}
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
              onFocus={(e) => e.target.style.borderColor = '#f5576c'}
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
              Mean Service Time:
            </label>
            <input
              type="number"
              value={serviceMean}
              onChange={(e) => setServiceMean(e.target.value)}
              min="0.01"
              step="0.01"
              style={{
                width: '100%',
                padding: '12px 15px',
                border: '2px solid #e0e0e0',
                borderRadius: '10px',
                fontSize: '16px',
                transition: 'all 0.3s ease',
                outline: 'none'
              }}
              onFocus={(e) => e.target.style.borderColor = '#f5576c'}
              onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
            />
          </div>

          <div style={{ animation: 'fadeIn 0.6s ease-out 0.5s both' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '8px',
              fontWeight: '600',
              color: '#555'
            }}>
              Service Variance:
            </label>
            <input
              type="number"
              value={serviceVariance}
              onChange={(e) => setServiceVariance(e.target.value)}
              min="0"
              step="0.01"
              style={{
                width: '100%',
                padding: '12px 15px',
                border: '2px solid #e0e0e0',
                borderRadius: '10px',
                fontSize: '16px',
                transition: 'all 0.3s ease',
                outline: 'none'
              }}
              onFocus={(e) => e.target.style.borderColor = '#f5576c'}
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
          <div style={{ animation: 'fadeIn 0.6s ease-out 0.6s both' }}>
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
              onFocus={(e) => e.target.style.borderColor = '#f5576c'}
              onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
            >
              <option value="Poisson">Poisson</option>
              <option value="Exponential">Exponential</option>
            </select>
          </div>

          <div style={{ animation: 'fadeIn 0.6s ease-out 0.7s both' }}>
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
              onFocus={(e) => e.target.style.borderColor = '#f5576c'}
              onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
            >
              <option value="Exponential">Exponential</option>
              <option value="Normal">Normal</option>
              <option value="Uniform">Uniform</option>
              <option value="Gamma">Gamma</option>
              <option value="Poisson">Poisson</option>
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
              padding: '16px',
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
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
              animation: 'fadeIn 0.6s ease-out 0.9s both'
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
              padding: '16px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontSize: '16px',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              animation: 'fadeIn 0.6s ease-out 1s both'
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
          animation: 'fadeIn 0.6s ease-out 1.1s both',
          boxShadow: '0 10px 30px rgba(79, 172, 254, 0.3)'
        }}>
          <p style={{ margin: '0 0 10px 0', fontWeight: '600' }}>
            ⚙️ M/G/S Simulation Info
          </p>
          <p style={{ margin: '0', opacity: '0.9', fontSize: '14px' }}>
            This setup simulates queueing systems with Poisson/Exponential arrivals and 
            General service distributions. Includes service time variance for more realistic modeling.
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
            box-shadow: 0 0 0 3px rgba(245, 87, 108, 0.1);
          }
          
          @media (max-width: 600px) {
            div[style*="max-width: 700px"] {
              padding: 25px;
            }
            
            h1 {
              font-size: 2rem;
            }
            
            div[style*="gridTemplateColumns"] {
              gridTemplateColumns: 1fr;
            }
            
            div[style*="flex"] {
              flex-direction: column;
            }
          }
        `}
      </style>
    </div>
  );
}

export default MGSimulate;