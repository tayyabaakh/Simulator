import React, { useState } from "react";
import Graph from "./Graph";

function MultiServerSimulation() {
  const [lambda, setLambda] = useState(2.96);
  const [mu, setMu] = useState(2.58);
  const [num, setNum] = useState(5);
  const [server, setServer] = useState(2);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("input");

  const expCumulative = (lamb, k) => {
    let cumulativeProb = 0;
    for (let x = 0; x <= k; x++) {
      const prob = 1 - Math.exp(-lamb * x);
      cumulativeProb += prob;
    }
    return cumulativeProb;
  };

  const runSimulation = () => {
    setLoading(true);
    
    setTimeout(() => {
      const ranges = [];
      let previousCp = 0;
      const cpArray = [];
      for (let i = 0; i < num; i++) {
        const cp = expCumulative(lambda, i);
        if (cp > 1) {
          break;
        }
        ranges.push({ lower: previousCp, upper: cp, minVal: i });
        cpArray.push(cp);
        previousCp = cp;
      }

      const serviceTimes = Array.from({ length: cpArray.length }, () => {
        let service;
        do {
          const randomNumber = Math.random();
          service = Math.round(-mu * Math.log(randomNumber));
        } while (service < 1);
        return service;
      });

      const interArrival = [0];
      for (let i = 1; i < cpArray.length; i++) {
        let ia;
        do {
          ia = Math.random();
        } while (ia >= cpArray[cpArray.length - 1]);
        interArrival.push(ia);
      }

      let arrival = 0;
      const arrivalTimes = [];
      const iaFinalArray = [];
      
      interArrival.slice(0, cpArray.length).forEach((ia, i) => {
        let iaFinal = -1;
        ranges.forEach((range) => {
          if (range.lower <= ia && ia <= range.upper) {
            iaFinal = range.minVal;
          }
        });
        
        arrival += iaFinal;
        arrivalTimes.push(arrival);
        iaFinalArray.push(iaFinal);
      });

      const patientDetails = [];
      let previousCpForIA = 0;
      for (let i = 0; i < cpArray.length; i++) {
        const cpVal = expCumulative(lambda, i);
        const minVal = i;
        const iaRange = `${previousCpForIA.toFixed(6)} - ${cpVal.toFixed(6)}`;
        const iaFinal = iaFinalArray[i];

        patientDetails.push({
          patientNo: i + 1,
          serviceTime: serviceTimes[i],
          cpLookup: previousCpForIA.toFixed(6),
          cp: cpVal.toFixed(6),
          min: minVal,
          iaRange,
          iaFinal: iaFinal,
          arrival: arrivalTimes[i],
        });
        previousCpForIA = cpVal;
      }

      const Start_Time = Array(cpArray.length).fill(0);
      const Finish_Time = Array(cpArray.length).fill(0);
      const Turnaround_Time = Array(cpArray.length).fill(0);
      const Waiting_Time = Array(cpArray.length).fill(0);
      const Response_Time = Array(cpArray.length).fill(0);

      const serverAvailability = Array(server).fill(0);
      const serverTasks = Array(server)
        .fill(0)
        .map(() => []);
      const serverBusyTime = Array(server).fill(0);

      const processOrder = [...Array(cpArray.length).keys()].sort(
        (a, b) => arrivalTimes[a] - arrivalTimes[b]
      );

      processOrder.forEach((i) => {
        let assignedServer = -1;
        for (let s = 0; s < server; s++) {
          if (serverAvailability[s] <= arrivalTimes[i]) {
            assignedServer = s;
            break;
          }
        }

        if (assignedServer === -1) {
          assignedServer = serverAvailability.indexOf(
            Math.min(...serverAvailability)
          );
        }

        Start_Time[i] = Math.max(
          serverAvailability[assignedServer],
          arrivalTimes[i]
        );
        Finish_Time[i] = Start_Time[i] + serviceTimes[i];
        Turnaround_Time[i] = Finish_Time[i] - arrivalTimes[i];
        Response_Time[i] = Start_Time[i] - arrivalTimes[i];
        Waiting_Time[i] = Turnaround_Time[i] - serviceTimes[i];

        serverAvailability[assignedServer] = Finish_Time[i];
        serverBusyTime[assignedServer] += serviceTimes[i];
        serverTasks[assignedServer].push({
          start: Start_Time[i],
          finish: Finish_Time[i],
          process: i,
        });
      });

      const serverUtilization = serverBusyTime.map(
        (busyTime) => (busyTime / Math.max(...Finish_Time)) * 100
      );

      const metrics = {
        avgWT: Waiting_Time.reduce((a, b) => a + b) / cpArray.length,
        avgRT: Response_Time.reduce((a, b) => a + b) / cpArray.length,
        avgTAT: Turnaround_Time.reduce((a, b) => a + b) / cpArray.length,
        avgST: serviceTimes.reduce((a, b) => a + b) / cpArray.length,
        overallUtilization: serverUtilization.reduce((a, b) => a + b, 0) / server,
      };

      setResults({
        patientDetails: {
          serviceTimes,
          arrivalTimes,
          Start_Time,
          Finish_Time,
          Turnaround_Time,
          Waiting_Time,
          Response_Time,
          cpLookup: patientDetails.map((detail) => detail.cpLookup),
          cp: patientDetails.map((detail) => detail.cp),
          min: patientDetails.map((detail) => detail.min),
          iaRange: patientDetails.map((detail) => detail.iaRange),
          iaFinal: patientDetails.map((detail) => detail.iaFinal),
        },
        metrics,
        serverUtilization,
        serverTasks,
      });
      setLoading(false);
      setActiveTab("results");
    }, 800);
  };

  const resetForm = () => {
    setLambda(2.96);
    setMu(2.58);
    setNum(5);
    setServer(2);
    setResults(null);
    setActiveTab("input");
  };

  return (
    <div style={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '40px 20px',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{ 
        maxWidth: '1200px', 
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
          M/M/S Queue Simulation
        </h1>

        {/* Tab Navigation */}
        <div style={{ 
          display: 'flex', 
          gap: '10px', 
          marginBottom: '30px',
          borderBottom: '2px solid #e0e0e0',
          paddingBottom: '10px'
        }}>
          <button
            onClick={() => setActiveTab("input")}
            style={{
              padding: '12px 24px',
              background: activeTab === "input" 
                ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' 
                : 'transparent',
              color: activeTab === "input" ? 'white' : '#666',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600',
              transition: 'all 0.3s ease'
            }}
          >
            Simulation Setup
          </button>
          {results && (
            <button
              onClick={() => setActiveTab("results")}
              style={{
                padding: '12px 24px',
                background: activeTab === "results" 
                  ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' 
                  : 'transparent',
                color: activeTab === "results" ? 'white' : '#666',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600',
                transition: 'all 0.3s ease'
              }}
            >
              Results
            </button>
          )}
        </div>

        {/* Input Section */}
        {activeTab === "input" && (
          <div style={{ animation: 'fadeIn 0.6s ease-out' }}>
            {/* Configuration Banner */}
            <div style={{ 
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              padding: '20px',
              borderRadius: '15px',
              marginBottom: '30px',
              color: 'white',
              boxShadow: '0 10px 30px rgba(245, 87, 108, 0.3)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ margin: '0 0 10px 0', fontSize: '1.2rem' }}>Current Configuration</h3>
                  <p style={{ margin: '0', opacity: '0.9' }}>
                    M/M/{server} Queue System
                  </p>
                  <p style={{ margin: '5px 0 0 0', opacity: '0.9' }}>
                    Exponential Arrivals • Exponential Service • FCFS Scheduling
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '2.5rem', fontWeight: '700' }}>
                    {(lambda / (server * mu)).toFixed(3)}
                  </div>
                  <div style={{ opacity: '0.9' }}>Utilization (ρ)</div>
                </div>
              </div>
            </div>

            {/* Input Grid */}
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '25px',
              marginBottom: '30px'
            }}>
              <div style={{ animation: 'fadeIn 0.6s ease-out 0.2s both' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '8px',
                  fontWeight: '600',
                  color: '#555',
                  fontSize: '14px'
                }}>
                  Arrival Rate (λ):
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="number"
                    value={lambda}
                    onChange={(e) => setLambda(parseFloat(e.target.value))}
                    step="0.01"
                    min="0.1"
                    style={{
                      width: '100%',
                      padding: '12px 15px',
                      border: '2px solid #e0e0e0',
                      borderRadius: '10px',
                      fontSize: '16px',
                      transition: 'all 0.3s ease',
                      outline: 'none',
                      paddingLeft: '40px'
                    }}
                  />
                  <span style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#667eea',
                    fontWeight: '600'
                  }}>λ</span>
                </div>
              </div>

              <div style={{ animation: 'fadeIn 0.6s ease-out 0.3s both' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '8px',
                  fontWeight: '600',
                  color: '#555',
                  fontSize: '14px'
                }}>
                  Service Rate (μ):
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="number"
                    value={mu}
                    onChange={(e) => setMu(parseFloat(e.target.value))}
                    step="0.01"
                    min="0.1"
                    style={{
                      width: '100%',
                      padding: '12px 15px',
                      border: '2px solid #e0e0e0',
                      borderRadius: '10px',
                      fontSize: '16px',
                      transition: 'all 0.3s ease',
                      outline: 'none',
                      paddingLeft: '40px'
                    }}
                  />
                  <span style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#764ba2',
                    fontWeight: '600'
                  }}>μ</span>
                </div>
              </div>

              <div style={{ animation: 'fadeIn 0.6s ease-out 0.4s both' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '8px',
                  fontWeight: '600',
                  color: '#555',
                  fontSize: '14px'
                }}>
                  Number of Patients:
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="number"
                    value={num}
                    onChange={(e) => setNum(parseInt(e.target.value))}
                    min="1"
                    max="1000"
                    style={{
                      width: '100%',
                      padding: '12px 15px',
                      border: '2px solid #e0e0e0',
                      borderRadius: '10px',
                      fontSize: '16px',
                      transition: 'all 0.3s ease',
                      outline: 'none',
                      paddingLeft: '40px'
                    }}
                  />
                  <span style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#f093fb',
                    fontWeight: '600'
                  }}>N</span>
                </div>
              </div>

              <div style={{ animation: 'fadeIn 0.6s ease-out 0.5s both' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '8px',
                  fontWeight: '600',
                  color: '#555',
                  fontSize: '14px'
                }}>
                  Number of Servers:
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="number"
                    value={server}
                    onChange={(e) => setServer(parseInt(e.target.value))}
                    min="1"
                    max="10"
                    style={{
                      width: '100%',
                      padding: '12px 15px',
                      border: '2px solid #e0e0e0',
                      borderRadius: '10px',
                      fontSize: '16px',
                      transition: 'all 0.3s ease',
                      outline: 'none',
                      paddingLeft: '40px'
                    }}
                  />
                  <span style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#f5576c',
                    fontWeight: '600'
                  }}>S</span>
                </div>
              </div>
            </div>

            {/* Info Section */}
            <div style={{ 
              background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
              padding: '20px',
              borderRadius: '15px',
              marginBottom: '30px',
              color: 'white'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '15px' }}>
                <div style={{
                  background: 'white',
                  color: '#4facfe',
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700',
                  fontSize: '18px'
                }}>
                  i
                </div>
                <h3 style={{ margin: '0', fontSize: '1.1rem' }}>Simulation Information</h3>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
                <div>
                  <div style={{ fontSize: '0.9rem', opacity: '0.9' }}>Arrival Distribution</div>
                  <div style={{ fontWeight: '600' }}>Exponential (λ)</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.9rem', opacity: '0.9' }}>Service Distribution</div>
                  <div style={{ fontWeight: '600' }}>Exponential (μ)</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.9rem', opacity: '0.9' }}>Scheduling</div>
                  <div style={{ fontWeight: '600' }}>FCFS</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.9rem', opacity: '0.9' }}>Queue Type</div>
                  <div style={{ fontWeight: '600' }}>M/M/{server}</div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ 
              display: 'flex',
              gap: '15px',
              marginTop: '20px'
            }}>
              <button 
                onClick={runSimulation}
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
                  overflow: 'hidden'
                }}
              >
                {loading ? (
                  <>
                    <span style={{ opacity: '0.7' }}>Running Simulation...</span>
                    <div style={{
                      position: 'absolute',
                      bottom: '0',
                      left: '0',
                      height: '3px',
                      background: 'linear-gradient(90deg, transparent, white, transparent)',
                      animation: 'loadingBar 1.5s infinite'
                    }}></div>
                  </>
                ) : 'Run Simulation'}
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
                  transition: 'all 0.3s ease'
                }}
              >
                Reset
              </button>
            </div>
          </div>
        )}

        {/* Results Section */}
        {activeTab === "results" && results && (
          <div style={{ animation: 'fadeIn 0.6s ease-out' }}>
            {/* Summary Metrics */}
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '20px',
              marginBottom: '30px'
            }}>
              {[
                { 
                  label: 'Avg Waiting Time', 
                  value: results.metrics.avgWT.toFixed(2), 
                  color: '#667eea', 
                  icon: '⏱️',
                  description: 'Time spent in queue'
                },
                { 
                  label: 'Avg Response Time', 
                  value: results.metrics.avgRT.toFixed(2), 
                  color: '#764ba2', 
                  icon: '⚡',
                  description: 'Time to first service'
                },
                { 
                  label: 'Avg Turnaround Time', 
                  value: results.metrics.avgTAT.toFixed(2), 
                  color: '#f093fb', 
                  icon: '🔄',
                  description: 'Total time in system'
                },
                { 
                  label: 'Avg Service Time', 
                  value: results.metrics.avgST.toFixed(2), 
                  color: '#f5576c', 
                  icon: '⚙️',
                  description: 'Time being served'
                },
              ].map((metric, idx) => (
                <div key={idx} style={{
                  background: 'white',
                  borderRadius: '12px',
                  padding: '20px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  borderTop: `5px solid ${metric.color}`,
                  position: 'relative',
                  overflow: 'hidden'
                }}>
                  <div style={{ 
                    position: 'absolute',
                    top: '-10px',
                    right: '-10px',
                    fontSize: '3rem',
                    opacity: '0.1'
                  }}>
                    {metric.icon}
                  </div>
                  <div style={{ 
                    fontSize: '2.5rem', 
                    fontWeight: '700',
                    color: metric.color,
                    marginBottom: '5px'
                  }}>
                    {metric.value}
                  </div>
                  <div style={{ color: '#666', fontWeight: '600', marginBottom: '5px' }}>
                    {metric.label}
                  </div>
                  <div style={{ fontSize: '12px', color: '#888' }}>
                    {metric.description}
                  </div>
                </div>
              ))}
            </div>

            {/* Server Utilization */}
            <div style={{ marginBottom: '30px' }}>
              <h2 style={{ 
                color: '#444', 
                marginBottom: '20px',
                paddingBottom: '10px',
                borderBottom: '2px solid #e0e0e0'
              }}>
                Server Utilization
              </h2>
              <div style={{ 
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '20px'
              }}>
                {results.serverUtilization.map((util, idx) => (
                  <div key={idx} style={{
                    background: `linear-gradient(135deg, ${util > 80 ? '#f093fb' : '#4facfe'} 0%, ${util > 80 ? '#f5576c' : '#00f2fe'} 100%)`,
                    borderRadius: '12px',
                    padding: '25px',
                    textAlign: 'center',
                    color: 'white',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                    position: 'relative',
                    overflow: 'hidden'
                  }}>
                    <div style={{ 
                      fontSize: '1.5rem', 
                      marginBottom: '10px', 
                      fontWeight: '600',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '10px'
                    }}>
                      <div style={{
                        background: 'rgba(255,255,255,0.2)',
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backdropFilter: 'blur(10px)'
                      }}>
                        {idx + 1}
                      </div>
                      Server {idx + 1}
                    </div>
                    <div style={{ fontSize: '3rem', fontWeight: '700' }}>
                      {util.toFixed(1)}%
                    </div>
                    <div style={{ 
                      fontSize: '0.9rem', 
                      opacity: '0.9', 
                      marginTop: '10px',
                      background: 'rgba(255,255,255,0.1)',
                      padding: '5px 10px',
                      borderRadius: '20px',
                      display: 'inline-block'
                    }}>
                      Utilization
                    </div>
                  </div>
                ))}
                {/* Overall Utilization */}
                <div style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  borderRadius: '12px',
                  padding: '25px',
                  textAlign: 'center',
                  color: 'white',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                }}>
                  <div style={{ fontSize: '1.5rem', marginBottom: '10px', fontWeight: '600' }}>
                    Overall
                  </div>
                  <div style={{ fontSize: '3rem', fontWeight: '700' }}>
                    {results.metrics.overallUtilization.toFixed(1)}%
                  </div>
                  <div style={{ fontSize: '0.9rem', opacity: '0.9', marginTop: '10px' }}>
                    Average Utilization
                  </div>
                </div>
              </div>
            </div>

            {/* Patient Details Table */}
            <div style={{ 
              marginBottom: '30px',
              borderRadius: '12px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              overflow: 'hidden'
            }}>
              <div style={{ 
                padding: '15px 20px', 
                background: '#667eea', 
                color: 'white',
                fontWeight: '600',
                fontSize: '1.1rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span>Patient Details</span>
                <span style={{ fontSize: '0.9rem', opacity: 0.9 }}>
                  Showing {results.patientDetails.serviceTimes.length} patients
                </span>
              </div>
              
              <div style={{ overflowX: 'auto' }}>
                <table style={{ 
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: '14px'
                }}>
                  <thead style={{ background: '#f8f9fa' }}>
                    <tr>
                      <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: '#444', borderBottom: '2px solid #e0e0e0' }}>#</th>
                      <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: '#444', borderBottom: '2px solid #e0e0e0' }}>Arrival</th>
                      <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: '#444', borderBottom: '2px solid #e0e0e0' }}>Service</th>
                      <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: '#444', borderBottom: '2px solid #e0e0e0' }}>Start</th>
                      <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: '#444', borderBottom: '2px solid #e0e0e0' }}>Finish</th>
                      <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: '#444', borderBottom: '2px solid #e0e0e0' }}>TAT</th>
                      <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: '#444', borderBottom: '2px solid #e0e0e0' }}>Waiting</th>
                      <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: '#444', borderBottom: '2px solid #e0e0e0' }}>Response</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.patientDetails.serviceTimes.map((_, i) => (
                      <tr key={i} style={{ 
                        borderBottom: '1px solid #e0e0e0',
                        background: i % 2 === 0 ? '#f9f9f9' : 'white'
                      }}>
                        <td style={{ padding: '12px', textAlign: 'center', fontWeight: '500' }}>{i + 1}</td>
                        <td style={{ padding: '12px', textAlign: 'center' }}>{results.patientDetails.arrivalTimes[i]}</td>
                        <td style={{ padding: '12px', textAlign: 'center' }}>{results.patientDetails.serviceTimes[i]}</td>
                        <td style={{ padding: '12px', textAlign: 'center' }}>{results.patientDetails.Start_Time[i]}</td>
                        <td style={{ padding: '12px', textAlign: 'center' }}>{results.patientDetails.Finish_Time[i]}</td>
                        <td style={{ padding: '12px', textAlign: 'center', fontWeight: '500' }}>{results.patientDetails.Turnaround_Time[i]}</td>
                        <td style={{ 
                          padding: '12px', 
                          textAlign: 'center',
                          color: results.patientDetails.Waiting_Time[i] > results.metrics.avgWT ? '#ff4444' : '#4CAF50',
                          fontWeight: '600'
                        }}>
                          {results.patientDetails.Waiting_Time[i]}
                        </td>
                        <td style={{ 
                          padding: '12px', 
                          textAlign: 'center',
                          color: results.patientDetails.Response_Time[i] > results.metrics.avgRT ? '#ff4444' : '#4CAF50',
                          fontWeight: '600'
                        }}>
                          {results.patientDetails.Response_Time[i]}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Graphs Section */}
            <div>
              <h2 style={{ 
                color: '#444', 
                marginBottom: '20px',
                paddingBottom: '10px',
                borderBottom: '2px solid #e0e0e0'
              }}>
                Performance Analysis
              </h2>
              <div style={{ 
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
                gap: '25px'
              }}>
                <div style={{
                  background: 'white',
                  borderRadius: '12px',
                  padding: '20px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  borderTop: '5px solid #667eea'
                }}>
                  <Graph
                    title="Interarrival Times"
                    labels={results.patientDetails.serviceTimes.map((_, i) => `P${i + 1}`)}
                    data={results.patientDetails.iaFinal}
                  />
                </div>
                
                <div style={{
                  background: 'white',
                  borderRadius: '12px',
                  padding: '20px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  borderTop: '5px solid #764ba2'
                }}>
                  <Graph
                    title="Arrival Times"
                    labels={results.patientDetails.serviceTimes.map((_, i) => `P${i + 1}`)}
                    data={results.patientDetails.arrivalTimes}
                  />
                </div>
                
                <div style={{
                  background: 'white',
                  borderRadius: '12px',
                  padding: '20px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  borderTop: '5px solid #f093fb'
                }}>
                  <Graph
                    title="Waiting Times"
                    labels={results.patientDetails.serviceTimes.map((_, i) => `P${i + 1}`)}
                    data={results.patientDetails.Waiting_Time}
                  />
                </div>
                
                <div style={{
                  background: 'white',
                  borderRadius: '12px',
                  padding: '20px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  borderTop: '5px solid #f5576c'
                }}>
                  <Graph
                    title="Turnaround Times"
                    labels={results.patientDetails.serviceTimes.map((_, i) => `P${i + 1}`)}
                    data={results.patientDetails.Turnaround_Time}
                  />
                </div>
                
                <div style={{
                  background: 'white',
                  borderRadius: '12px',
                  padding: '20px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  borderTop: '5px solid #4facfe'
                }}>
                  <Graph
                    title="Response Times"
                    labels={results.patientDetails.serviceTimes.map((_, i) => `P${i + 1}`)}
                    data={results.patientDetails.Response_Time}
                  />
                </div>
                
                <div style={{
                  background: 'white',
                  borderRadius: '12px',
                  padding: '20px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  borderTop: '5px solid #00f2fe'
                }}>
                  <Graph
                    title="Server Utilization"
                    labels={results.serverUtilization.map((_, i) => `S${i + 1}`)}
                    data={results.serverUtilization}
                    type="bar"
                  />
                </div>
              </div>
            </div>

            {/* Back Button */}
            <div style={{ textAlign: 'center', marginTop: '40px' }}>
              <button 
                onClick={() => setActiveTab("input")}
                style={{
                  padding: '12px 40px',
                  background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '16px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  transition: 'all 0.3s ease'
                }}
              >
                ← Back to Simulation Setup
              </button>
            </div>
          </div>
        )}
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
          
          input:focus {
            border-color: #667eea;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
          }
          
          button:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
          }
          
          button:active:not(:disabled) {
            transform: translateY(0);
          }
          
          tr:hover {
            background: #f0f7ff !important;
          }
          
          @media (max-width: 768px) {
            div[style*="max-width: 1200px"] {
              padding: 20px;
            }
            
            h1 {
              font-size: 2rem;
            }
            
            div[style*="gridTemplateColumns"] {
              gridTemplateColumns: 1fr;
            }
            
            div[style*="gridTemplateColumns: repeat(auto-fit, minmax(400px, 1fr))"] {
              gridTemplateColumns: 1fr;
            }
            
            table {
              font-size: 12px;
            }
          }
        `}
      </style>
    </div>
  );
}

export default MultiServerSimulation;