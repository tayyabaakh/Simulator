import React, { useState } from "react";
import { useNavigate } from 'react-router-dom';

function MGSimulate() {
  const navigate = useNavigate();
  const [arrivalDistribution, setArrivalDistribution] = useState('Poisson');
  const [serviceDistribution, setServiceDistribution] = useState('Normal');
  const [numServers, setNumServers] = useState('2');
  const [arrivalRate, setArrivalRate] = useState('4');
  const [serviceMean, setServiceMean] = useState('0.3');
  const [serviceVariance, setServiceVariance] = useState('0.05');
  const [uniformMin, setUniformMin] = useState('0.2');
  const [uniformMax, setUniformMax] = useState('0.4');
  const [loading, setLoading] = useState(false);

  const handleSubmit = () => {
    setLoading(true);
    
    setTimeout(() => {
      console.log(`Navigating with Arrival: ${arrivalDistribution}, Service: ${serviceDistribution}`);

      if (arrivalDistribution === 'Poisson' && serviceDistribution === 'Uniform') {
        navigate('/MG_poisson_uni'); 
      } 
      else if (arrivalDistribution === 'Poisson' && serviceDistribution === 'Normal') {
        navigate('/MG_poisson_norm');
      } 
      else if (arrivalDistribution === 'Exponential' && serviceDistribution === 'Uniform') {
        navigate('/MG_exp_uni');
      } 
      else if (arrivalDistribution === 'Exponential' && serviceDistribution === 'Normal') {
        navigate('/MG_exp_norm');
      } 
      else {
        setLoading(false);
        alert(`Route for ${arrivalDistribution}/${serviceDistribution} not configured`);
      }
    }, 800);
  };

  const resetForm = () => {
    setArrivalDistribution('Poisson');
    setServiceDistribution('Normal');
    setNumServers('2');
    setArrivalRate('4');
    setServiceMean('0.3');
    setServiceVariance('0.05');
    setUniformMin('0.2');
    setUniformMax('0.4');
  };

  const serviceRate = serviceMean ? (1/parseFloat(serviceMean)).toFixed(3) : 'N/A';
  const utilization = arrivalRate && serviceMean && numServers 
    ? (arrivalRate / (numServers * (1/parseFloat(serviceMean)))).toFixed(3)
    : '0.000';
  
  const cvSquared = serviceMean && serviceVariance 
    ? (parseFloat(serviceVariance) / Math.pow(parseFloat(serviceMean), 2)).toFixed(3)
    : 'N/A';

  return (
    <div style={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%)',
      padding: '40px 20px',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{ 
        maxWidth: '800px', 
        margin: '0 auto',
        background: 'rgba(255, 255, 255, 0.97)',
        borderRadius: '20px',
        padding: '40px',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.1)',
        animation: 'slideUp 0.8s ease-out'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '15px',
          marginBottom: '30px'
        }}>
          <div style={{
            width: '50px',
            height: '50px',
            background: 'linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%)',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '24px',
            color: 'white',
            boxShadow: '0 5px 15px rgba(255, 154, 158, 0.4)'
          }}>
            ⚙️
          </div>
          <h1 style={{ 
            margin: '0',
            background: 'linear-gradient(90deg, #ff6b6b, #ff9a9e)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontSize: '2.5rem',
            fontWeight: '700'
          }}>
            M/G/S Simulation
          </h1>
        </div>
        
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
              onFocus={(e) => e.target.style.borderColor = '#ff6b6b'}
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
              onFocus={(e) => e.target.style.borderColor = '#ff6b6b'}
              onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
            />
          </div>

          {serviceDistribution === 'Normal' && (
            <>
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
                  onFocus={(e) => e.target.style.borderColor = '#ff6b6b'}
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
                  onFocus={(e) => e.target.style.borderColor = '#ff6b6b'}
                  onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                />
              </div>
            </>
          )}

          {serviceDistribution === 'Uniform' && (
            <>
              <div style={{ animation: 'fadeIn 0.6s ease-out 0.4s both' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '8px',
                  fontWeight: '600',
                  color: '#555'
                }}>
                  Min Service Time:
                </label>
                <input
                  type="number"
                  value={uniformMin}
                  onChange={(e) => setUniformMin(e.target.value)}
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
                  onFocus={(e) => e.target.style.borderColor = '#ff6b6b'}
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
                  Max Service Time:
                </label>
                <input
                  type="number"
                  value={uniformMax}
                  onChange={(e) => setUniformMax(e.target.value)}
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
                  onFocus={(e) => e.target.style.borderColor = '#ff6b6b'}
                  onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                />
              </div>
            </>
          )}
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
              onFocus={(e) => e.target.style.borderColor = '#ff6b6b'}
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
              onFocus={(e) => e.target.style.borderColor = '#ff6b6b'}
              onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
            >
              <option value="Normal">Normal</option>
              <option value="Uniform">Uniform</option>
              <option value="Exponential">Exponential</option>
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
              background: 'linear-gradient(135deg, #ff6b6b 0%, #ff9a9e 100%)',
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
                <span style={{ opacity: '0.8' }}>Starting Simulation...</span>
                <div style={{
                  position: 'absolute',
                  bottom: '0',
                  left: '0',
                  height: '3px',
                  background: 'linear-gradient(90deg, transparent, white, transparent)',
                  animation: 'loadingBar 1.5s infinite'
                }}></div>
              </>
            ) : '🚀 Start Simulation'}
          </button>
          
          <button 
            onClick={resetForm}
            style={{
              flex: '1',
              padding: '16px',
              background: 'linear-gradient(135deg, #36d1dc 0%, #5b86e5 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontSize: '16px',
              cursor: 'pointer',
              fontWeight: '600',
              transition: 'all 0.3s ease',
              animation: 'fadeIn 0.6s ease-out 1s both'
            }}
            onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
            onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
          >
            🔄 Reset
          </button>
        </div>

        <div style={{ 
          marginTop: '30px',
          padding: '20px',
          background: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
          borderRadius: '15px',
          color: '#333',
          animation: 'fadeIn 0.6s ease-out 1.1s both',
          boxShadow: '0 10px 30px rgba(168, 237, 234, 0.2)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <div style={{
              width: '30px',
              height: '30px',
              background: 'linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%)',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '14px'
            }}>
              ℹ️
            </div>
            <p style={{ margin: '0', fontWeight: '600' }}>
              M/G/S Simulation Information
            </p>
          </div>
          <p style={{ margin: '0', opacity: '0.8', fontSize: '14px' }}>
            This setup simulates queueing systems with Markovian arrivals (M) and 
            General service distributions (G) with multiple servers (S). 
            Select your desired arrival and service distributions to begin the simulation.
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
            box-shadow: 0 0 0 3px rgba(255, 107, 107, 0.2);
          }
          
          @media (max-width: 768px) {
            div[style*="max-width: 800px"] {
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
            
            div[style*="display: flex"] {
              flex-direction: column;
              align-items: flex-start;
            }
          }
          
          @media (max-width: 480px) {
            div[style*="padding: 40px 20px"] {
              padding: 20px 10px;
            }
            
            div[style*="padding: 40px"] {
              padding: 20px;
            }
            
            h1 {
              font-size: 1.8rem;
            }
          }
        `}
      </style>
    </div>
  );
}

export default MGSimulate;