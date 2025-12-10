import React, { useState } from "react";
import Graph from "./Graph";

function MultiServerSimulation() {
  const [a, seta] = useState(1);
  const [b, setb] = useState(3);
  const [mu, setMu] = useState(2.58);
  const [sd, setSd] = useState(0.5);
  const [num, setNum] = useState(5);
  const [server, setServer] = useState(2);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("input");

  const UniCumulative = (a, b, k) => {
    let cumulativeProb = 0;
    let prob = (k - a) / (b - a);
    if (k < a) {
      prob = 0;
    }
    else if (k > b) {
      prob = 1;
    }
    cumulativeProb += prob;
    return cumulativeProb;
  };

  const runSimulation = () => {
    if (!a || !b || !mu || !sd || !num || !server) {
      alert("Please fill in all required parameters");
      return;
    }
    
    if (a >= b) {
      alert("Minimum value (a) must be less than Maximum value (b)");
      return;
    }
    
    setLoading(true);
    
    setTimeout(() => {
      const ranges = [];
      let previousCp = 0;
      const cpArray = [];
      for (let i = 0; i < num; i++) {
        const cp = UniCumulative(a, b, i);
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
          const r1 = Math.random();
          const r2 = Math.random();
          service = Math.round(mu + sd * (Math.cos(2 * Math.PI * r1) * Math.sqrt(-2 * Math.log(r2))));
        } while (service < 1);
        return service;
      });

      const interArrival = [];
      for (let i = 1; i < cpArray.length; i++) {
        let ia;
        do {
          ia = Math.random();
        } while (ia >= cpArray[cpArray.length - 1]);
        interArrival.push(ia);
      }

      let arrival = 0;
      const arrivalTimes = [0];
      const iaFinalArray = [0];

      interArrival.slice(0, cpArray.length - 1).forEach((ia) => {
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
        const cpVal = UniCumulative(a, b, i);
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
      const serverTasks = Array(server).fill().map(() => []);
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

      const totalServiceTime = serviceTimes.reduce((a, b) => a + b, 0);
      const serverUtilization = serverBusyTime.map(
        (busyTime) => (busyTime / totalServiceTime) * 100
      );

      const metrics = {
        avgWT: Waiting_Time.reduce((a, b) => a + b) / cpArray.length,
        avgRT: Response_Time.reduce((a, b) => a + b) / cpArray.length,
        avgTAT: Turnaround_Time.reduce((a, b) => a + b) / cpArray.length,
        avgST: serviceTimes.reduce((a, b) => a + b) / cpArray.length,
        overallUtilization: serverUtilization.reduce((a, b) => a + b, 0) / server,
      };

      setResults({
        patientDetails,
        metrics,
        serverUtilization: serverUtilization.map((util, idx) => ({
          server: idx + 1,
          utilization: util,
          busyTime: serverBusyTime[idx]
        })),
        serverTasks,
        Start_Time,
        Finish_Time,
        Turnaround_Time,
        Waiting_Time,
        Response_Time,
        arrivalTimes,
        iaFinalArray,
        serviceTimes,
      });
      
      setLoading(false);
      setActiveTab("results");
    }, 800);
  };

  const resetForm = () => {
    seta(1);
    setb(3);
    setMu(2.58);
    setSd(0.5);
    setNum(5);
    setServer(2);
    setResults(null);
    setActiveTab("input");
  };

  const calculateExpectedUtilization = () => {
    if (!a || !b || !mu || !sd || !server) return "0.00";
    const avgArrivalInterval = (Number(a) + Number(b)) / 2;
    const arrivalRate = 1 / avgArrivalInterval;
    const utilization = (arrivalRate * mu) / server;
    return Math.min(utilization * 100, 100).toFixed(2);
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
          U/N/c Queue Simulation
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
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
              padding: '25px',
              borderRadius: '15px',
              marginBottom: '30px',
              color: 'white',
              boxShadow: '0 10px 30px rgba(79, 172, 254, 0.3)'
            }}>
              <div>
                <h3 style={{ margin: '0 0 10px 0', fontSize: '1.3rem' }}>
                  Uniform/Normal Multi-Server Queue
                </h3>
                <p style={{ margin: '0', opacity: '0.9', fontSize: '14px' }}>
                  Uniform Arrivals • Normal Service • FCFS Scheduling
                </p>
                {a && b && mu && sd && (
                  <p style={{ margin: '5px 0 0 0', opacity: '0.9', fontSize: '14px' }}>
                    Arrival: U({a}, {b}) • Service: N(μ={mu}, σ={sd}) • {server} Server{server > 1 ? 's' : ''}
                  </p>
                )}
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '2.5rem', fontWeight: '700' }}>
                  {calculateExpectedUtilization()}%
                </div>
                <div style={{ opacity: '0.9' }}>Expected Utilization</div>
              </div>
            </div>

            {/* Main Input Grid */}
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '20px',
              marginBottom: '30px'
            }}>
              {/* Arrival Distribution */}
              <div style={{ 
                background: 'white',
                borderRadius: '12px',
                padding: '25px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                border: '2px solid #667eea'
              }}>
                <h3 style={{ 
                  margin: '0 0 20px 0', 
                  color: '#444',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px'
                }}>
                  <span style={{ 
                    background: '#667eea',
                    color: 'white',
                    width: '30px',
                    height: '30px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '700'
                  }}>1</span>
                  Arrival Distribution (Uniform)
                </h3>
                <div style={{ display: 'grid', gap: '15px' }}>
                  <div>
                    <label style={{ 
                      display: 'block', 
                      marginBottom: '8px',
                      fontWeight: '600',
                      color: '#555'
                    }}>
                      Minimum (a):
                    </label>
                    <input
                      type="number"
                      value={a}
                      onChange={(e) => seta(parseFloat(e.target.value))}
                      min="0.1"
                      step="0.01"
                      placeholder="Min arrival time"
                      required
                      style={{
                        width: '100%',
                        padding: '12px 15px',
                        border: '2px solid #e0e0e0',
                        borderRadius: '10px',
                        fontSize: '16px',
                        transition: 'all 0.3s ease',
                        outline: 'none'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ 
                      display: 'block', 
                      marginBottom: '8px',
                      fontWeight: '600',
                      color: '#555'
                    }}>
                      Maximum (b):
                    </label>
                    <input
                      type="number"
                      value={b}
                      onChange={(e) => setb(parseFloat(e.target.value))}
                      min={a ? Number(a) + 0.1 : 0.1}
                      step="0.01"
                      placeholder="Max arrival time"
                      required
                      style={{
                        width: '100%',
                        padding: '12px 15px',
                        border: '2px solid #e0e0e0',
                        borderRadius: '10px',
                        fontSize: '16px',
                        transition: 'all 0.3s ease',
                        outline: 'none'
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Service Distribution */}
              <div style={{ 
                background: 'white',
                borderRadius: '12px',
                padding: '25px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                border: '2px solid #4facfe'
              }}>
                <h3 style={{ 
                  margin: '0 0 20px 0', 
                  color: '#444',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px'
                }}>
                  <span style={{ 
                    background: '#4facfe',
                    color: 'white',
                    width: '30px',
                    height: '30px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '700'
                  }}>2</span>
                  Service Distribution (Normal)
                </h3>
                <div style={{ display: 'grid', gap: '15px' }}>
                  <div>
                    <label style={{ 
                      display: 'block', 
                      marginBottom: '8px',
                      fontWeight: '600',
                      color: '#555'
                    }}>
                      Mean (μ):
                    </label>
                    <input
                      type="number"
                      value={mu}
                      onChange={(e) => setMu(parseFloat(e.target.value))}
                      min="0.1"
                      step="0.01"
                      placeholder="Mean service time"
                      required
                      style={{
                        width: '100%',
                        padding: '12px 15px',
                        border: '2px solid #e0e0e0',
                        borderRadius: '10px',
                        fontSize: '16px',
                        transition: 'all 0.3s ease',
                        outline: 'none'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ 
                      display: 'block', 
                      marginBottom: '8px',
                      fontWeight: '600',
                      color: '#555'
                    }}>
                      Standard Deviation (σ):
                    </label>
                    <input
                      type="number"
                      value={sd}
                      onChange={(e) => setSd(parseFloat(e.target.value))}
                      min="0.1"
                      step="0.01"
                      placeholder="Standard deviation"
                      required
                      style={{
                        width: '100%',
                        padding: '12px 15px',
                        border: '2px solid #e0e0e0',
                        borderRadius: '10px',
                        fontSize: '16px',
                        transition: 'all 0.3s ease',
                        outline: 'none'
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* System Parameters */}
              <div style={{ 
                background: 'white',
                borderRadius: '12px',
                padding: '25px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                border: '2px solid #f093fb'
              }}>
                <h3 style={{ 
                  margin: '0 0 20px 0', 
                  color: '#444',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px'
                }}>
                  <span style={{ 
                    background: '#f093fb',
                    color: 'white',
                    width: '30px',
                    height: '30px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '700'
                  }}>3</span>
                  System Parameters
                </h3>
                <div style={{ display: 'grid', gap: '15px' }}>
                  <div>
                    <label style={{ 
                      display: 'block', 
                      marginBottom: '8px',
                      fontWeight: '600',
                      color: '#555'
                    }}>
                      Number of Patients:
                    </label>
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
                        outline: 'none'
                      }}
                    />
                  </div>
                  <div>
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
                        outline: 'none'
                      }}
                    />
                  </div>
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
                disabled={loading || !a || !b || !mu || !sd}
                style={{
                  flex: '2',
                  padding: '15px',
                  background: loading || !a || !b || !mu || !sd
                    ? '#cccccc' 
                    : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  fontSize: '18px',
                  cursor: loading || !a || !b || !mu || !sd ? 'not-allowed' : 'pointer',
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

            {/* Info Box */}
            <div style={{ 
              marginTop: '30px',
              padding: '20px',
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              borderRadius: '15px',
              color: 'white',
              boxShadow: '0 10px 30px rgba(245, 87, 108, 0.3)'
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '15px' }}>
                <div style={{ fontSize: '2rem' }}>📊</div>
                <div>
                  <p style={{ margin: '0 0 10px 0', fontWeight: '600' }}>
                    U/N/c Queue Information
                  </p>
                  <p style={{ margin: '0', opacity: '0.9', fontSize: '14px' }}>
                    This simulation models a multi-server queueing system with uniform interarrival times (U) 
                    and normal service times (N). The system uses First-Come-First-Served (FCFS) scheduling. 
                    Interarrival times follow a uniform distribution between a and b, while service times 
                    follow a normal distribution with mean μ and standard deviation σ.
                  </p>
                </div>
              </div>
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
                { label: 'Avg Waiting Time', value: results.metrics.avgWT.toFixed(2), color: '#667eea', icon: '⏱️' },
                { label: 'Avg Response Time', value: results.metrics.avgRT.toFixed(2), color: '#764ba2', icon: '⚡' },
                { label: 'Avg Turnaround Time', value: results.metrics.avgTAT.toFixed(2), color: '#f093fb', icon: '🔄' },
                { label: 'Avg Service Time', value: results.metrics.avgST.toFixed(2), color: '#f5576c', icon: '⚙️' },
              ].map((metric, idx) => (
                <div key={idx} style={{
                  background: 'white',
                  borderRadius: '12px',
                  padding: '20px',
                  textAlign: 'center',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  borderTop: `5px solid ${metric.color}`,
                  position: 'relative',
                  overflow: 'hidden'
                }}>
                  <div style={{ 
                    position: 'absolute',
                    top: '-20px',
                    right: '-20px',
                    fontSize: '4rem',
                    opacity: '0.1',
                    transform: 'rotate(15deg)'
                  }}>
                    {metric.icon}
                  </div>
                  <div style={{ 
                    fontSize: '2.5rem', 
                    fontWeight: '700',
                    color: metric.color,
                    marginBottom: '10px'
                  }}>
                    {metric.value}
                  </div>
                  <div style={{ color: '#666', fontWeight: '600' }}>
                    {metric.label}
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
                borderBottom: '2px solid #e0e0e0',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <span style={{ 
                  background: '#4facfe',
                  color: 'white',
                  width: '35px',
                  height: '35px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700'
                }}>1</span>
                Server Utilization
              </h2>
              <div style={{ 
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '15px'
              }}>
                {results.serverUtilization.map((util, idx) => (
                  <div key={idx} style={{
                    background: `linear-gradient(135deg, ${util.utilization > 80 ? '#f093fb' : '#4facfe'} 0%, ${util.utilization > 80 ? '#f5576c' : '#00f2fe'} 100%)`,
                    borderRadius: '12px',
                    padding: '20px',
                    textAlign: 'center',
                    color: 'white',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                    transform: 'translateY(0)',
                    transition: 'transform 0.3s ease',
                    cursor: 'pointer',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                  >
                    <div style={{ 
                      position: 'absolute',
                      top: '-10px',
                      right: '-10px',
                      fontSize: '3rem',
                      opacity: '0.2'
                    }}>
                      ⚙️
                    </div>
                    <div style={{ fontSize: '1.5rem', marginBottom: '10px', fontWeight: '600' }}>
                      Server {idx + 1}
                    </div>
                    <div style={{ fontSize: '2.5rem', fontWeight: '700' }}>
                      {util.utilization.toFixed(1)}%
                    </div>
                    <div style={{ fontSize: '0.9rem', opacity: '0.9', marginTop: '5px' }}>
                      {util.busyTime.toFixed(1)} units busy
                    </div>
                  </div>
                ))}
                <div style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  borderRadius: '12px',
                  padding: '20px',
                  textAlign: 'center',
                  color: 'white',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                }}>
                  <div style={{ fontSize: '1.5rem', marginBottom: '10px', fontWeight: '600' }}>
                    Overall
                  </div>
                  <div style={{ fontSize: '2.5rem', fontWeight: '700' }}>
                    {results.metrics.overallUtilization.toFixed(1)}%
                  </div>
                  <div style={{ fontSize: '0.9rem', opacity: '0.9', marginTop: '5px' }}>
                    Average Utilization
                  </div>
                </div>
              </div>
            </div>

            {/* Patient Details Tables */}
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '30px',
              marginBottom: '30px'
            }}>
              {/* Patient IA Details */}
              <div style={{
                background: 'white',
                borderRadius: '12px',
                padding: '20px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                borderTop: '5px solid #667eea'
              }}>
                <h3 style={{ 
                  marginBottom: '15px', 
                  color: '#444', 
                  textAlign: 'center',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px'
                }}>
                  <span style={{ 
                    background: '#667eea',
                    color: 'white',
                    width: '30px',
                    height: '30px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '700'
                  }}>2</span>
                  Patient Arrival & Service Details
                </h3>
                <div style={{ overflowX: 'auto', maxHeight: '400px' }}>
                  <table style={{ 
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontSize: '11px'
                  }}>
                    <thead style={{ 
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      position: 'sticky',
                      top: 0 
                    }}>
                      <tr>
                        <th style={{ padding: '10px', textAlign: 'center', fontWeight: '600' }}>Patient</th>
                        <th style={{ padding: '10px', textAlign: 'center', fontWeight: '600' }}>Service</th>
                        <th style={{ padding: '10px', textAlign: 'center', fontWeight: '600' }}>CP Lookup</th>
                        <th style={{ padding: '10px', textAlign: 'center', fontWeight: '600' }}>CP</th>
                        <th style={{ padding: '10px', textAlign: 'center', fontWeight: '600' }}>IA Final</th>
                        <th style={{ padding: '10px', textAlign: 'center', fontWeight: '600' }}>Arrival</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.patientDetails.map((detail, i) => (
                        <tr key={i} style={{ 
                          borderBottom: '1px solid #e0e0e0',
                          background: i % 2 === 0 ? '#f9f9f9' : 'white',
                          transition: 'background 0.2s ease'
                        }}>
                          <td style={{ padding: '10px', textAlign: 'center', fontWeight: '500' }}>
                            <div style={{
                              background: '#667eea',
                              color: 'white',
                              width: '25px',
                              height: '25px',
                              borderRadius: '50%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              margin: '0 auto'
                            }}>
                              {i + 1}
                            </div>
                          </td>
                          <td style={{ padding: '10px', textAlign: 'center', fontWeight: '600' }}>
                            <span style={{
                              padding: '4px 8px',
                              background: detail.serviceTime > 10 ? '#ff4444' : '#4CAF50',
                              color: 'white',
                              borderRadius: '10px',
                              fontSize: '10px'
                            }}>
                              {detail.serviceTime}
                            </span>
                          </td>
                          <td style={{ padding: '10px', textAlign: 'center', fontSize: '10px' }}>{detail.cpLookup}</td>
                          <td style={{ padding: '10px', textAlign: 'center', fontSize: '10px' }}>{detail.cp}</td>
                          <td style={{ padding: '10px', textAlign: 'center' }}>{detail.iaFinal}</td>
                          <td style={{ padding: '10px', textAlign: 'center' }}>{detail.arrival}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Performance Metrics */}
              <div style={{
                background: 'white',
                borderRadius: '12px',
                padding: '20px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                borderTop: '5px solid #764ba2'
              }}>
                <h3 style={{ 
                  marginBottom: '15px', 
                  color: '#444', 
                  textAlign: 'center',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px'
                }}>
                  <span style={{ 
                    background: '#764ba2',
                    color: 'white',
                    width: '30px',
                    height: '30px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '700'
                  }}>3</span>
                  Performance Metrics
                </h3>
                <div style={{ overflowX: 'auto', maxHeight: '400px' }}>
                  <table style={{ 
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontSize: '11px'
                  }}>
                    <thead style={{ 
                      background: 'linear-gradient(135deg, #764ba2 0%, #f093fb 100%)',
                      color: 'white',
                      position: 'sticky',
                      top: 0 
                    }}>
                      <tr>
                        <th style={{ padding: '10px', textAlign: 'center', fontWeight: '600' }}>Patient</th>
                        <th style={{ padding: '10px', textAlign: 'center', fontWeight: '600' }}>Start</th>
                        <th style={{ padding: '10px', textAlign: 'center', fontWeight: '600' }}>Finish</th>
                        <th style={{ padding: '10px', textAlign: 'center', fontWeight: '600' }}>TAT</th>
                        <th style={{ padding: '10px', textAlign: 'center', fontWeight: '600' }}>WT</th>
                        <th style={{ padding: '10px', textAlign: 'center', fontWeight: '600' }}>RT</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.Start_Time.map((startTime, i) => (
                        <tr key={i} style={{ 
                          borderBottom: '1px solid #e0e0e0',
                          background: i % 2 === 0 ? '#f9f9f9' : 'white'
                        }}>
                          <td style={{ padding: '10px', textAlign: 'center', fontWeight: '500' }}>
                            <div style={{
                              background: '#764ba2',
                              color: 'white',
                              width: '25px',
                              height: '25px',
                              borderRadius: '50%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              margin: '0 auto'
                            }}>
                              {i + 1}
                            </div>
                          </td>
                          <td style={{ padding: '10px', textAlign: 'center' }}>{startTime}</td>
                          <td style={{ padding: '10px', textAlign: 'center' }}>{results.Finish_Time[i]}</td>
                          <td style={{ padding: '10px', textAlign: 'center', fontWeight: '500' }}>
                            <span style={{
                              padding: '3px 8px',
                              background: results.Turnaround_Time[i] > 20 ? '#ff4444' : '#4CAF50',
                              color: 'white',
                              borderRadius: '10px',
                              fontSize: '10px'
                            }}>
                              {results.Turnaround_Time[i]}
                            </span>
                          </td>
                          <td style={{ padding: '10px', textAlign: 'center' }}>
                            <span style={{
                              padding: '3px 8px',
                              background: results.Waiting_Time[i] > 10 ? '#ff8800' : '#2196F3',
                              color: 'white',
                              borderRadius: '10px',
                              fontSize: '10px'
                            }}>
                              {results.Waiting_Time[i]}
                            </span>
                          </td>
                          <td style={{ padding: '10px', textAlign: 'center' }}>
                            <span style={{
                              padding: '3px 8px',
                              background: results.Response_Time[i] > 5 ? '#ff4444' : '#009688',
                              color: 'white',
                              borderRadius: '10px',
                              fontSize: '10px'
                            }}>
                              {results.Response_Time[i]}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Server Timelines */}
            <div style={{ marginBottom: '30px' }}>
              <h2 style={{ 
                color: '#444', 
                marginBottom: '20px',
                paddingBottom: '10px',
                borderBottom: '2px solid #e0e0e0',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <span style={{ 
                  background: '#f093fb',
                  color: 'white',
                  width: '35px',
                  height: '35px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700'
                }}>4</span>
                Server Timelines
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {results.serverTasks.map((tasks, idx) => (
                  <div key={idx} style={{
                    background: 'white',
                    borderRadius: '12px',
                    padding: '20px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    borderLeft: `5px solid #f093fb`
                  }}>
                    <div style={{ 
                      fontSize: '1.2rem', 
                      fontWeight: '600',
                      color: '#f093fb',
                      marginBottom: '15px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px'
                    }}>
                      <div style={{
                        background: '#f093fb',
                        color: 'white',
                        width: '30px',
                        height: '30px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        {idx + 1}
                      </div>
                      Server {idx + 1} Task Schedule
                    </div>
                    <div style={{ 
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '8px',
                      padding: '15px',
                      background: '#f8f9fa',
                      borderRadius: '10px',
                      minHeight: '60px'
                    }}>
                      {tasks.length > 0 ? tasks.map((task, taskIdx) => (
                        <div key={taskIdx} style={{
                          padding: '10px 15px',
                          background: `hsl(${(task.process * 50) % 360}, 70%, 70%)`,
                          borderRadius: '8px',
                          fontWeight: '600',
                          color: '#333',
                          minWidth: '80px',
                          textAlign: 'center',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                          position: 'relative',
                          overflow: 'hidden',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center'
                        }}>
                          <div style={{ fontSize: '14px' }}>P{task.process + 1}</div>
                          <div style={{ 
                            fontSize: '11px',
                            opacity: '0.8',
                            marginTop: '3px'
                          }}>
                            {task.start}-{task.finish}
                          </div>
                        </div>
                      )) : (
                        <div style={{
                          width: '100%',
                          textAlign: 'center',
                          padding: '20px',
                          color: '#999',
                          fontStyle: 'italic'
                        }}>
                          No tasks assigned to this server
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Graphs Section */}
            <div style={{ marginBottom: '30px' }}>
              <h2 style={{ 
                color: '#444', 
                marginBottom: '20px',
                paddingBottom: '10px',
                borderBottom: '2px solid #e0e0e0',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <span style={{ 
                  background: '#4facfe',
                  color: 'white',
                  width: '35px',
                  height: '35px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700'
                }}>5</span>
                Performance Visualization
              </h2>
              <div style={{ 
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
                gap: '25px'
              }}>
                {[
                  { 
                    component: <Graph
                      title="Interarrival Times"
                      labels={results.patientDetails.map((_, i) => `P${i + 1}`)}
                      data={results.patientDetails.map(detail => detail.iaFinal)}
                      type="bar"
                    />,
                    color: '#667eea'
                  },
                  { 
                    component: <Graph
                      title="Service Times"
                      labels={results.patientDetails.map((_, i) => `P${i + 1}`)}
                      data={results.serviceTimes}
                      type="bar"
                    />,
                    color: '#764ba2'
                  },
                  { 
                    component: <Graph
                      title="Waiting Times"
                      labels={results.patientDetails.map((_, i) => `P${i + 1}`)}
                      data={results.Waiting_Time}
                      type="bar"
                    />,
                    color: '#f093fb'
                  },
                  { 
                    component: <Graph
                      title="Turnaround Times"
                      labels={results.patientDetails.map((_, i) => `P${i + 1}`)}
                      data={results.Turnaround_Time}
                      type="bar"
                    />,
                    color: '#f5576c'
                  },
                  { 
                    component: <Graph
                      title="Response Times"
                      labels={results.patientDetails.map((_, i) => `P${i + 1}`)}
                      data={results.Response_Time}
                      type="bar"
                    />,
                    color: '#4facfe'
                  },
                  { 
                    component: <Graph
                      title="Server Utilization"
                      labels={results.serverUtilization.map(u => `S${u.server}`)}
                      data={results.serverUtilization.map(u => u.utilization)}
                      type="bar"
                    />,
                    color: '#00f2fe'
                  }
                ].map((item, idx) => (
                  <div key={idx} style={{
                    background: 'white',
                    borderRadius: '12px',
                    padding: '20px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    borderTop: `5px solid ${item.color}`,
                    transition: 'transform 0.3s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                  >
                    {item.component}
                  </div>
                ))}
              </div>
            </div>

            {/* Detailed Metrics Table */}
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '20px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              marginBottom: '30px',
              borderTop: '5px solid #667eea'
            }}>
              <h3 style={{ 
                marginBottom: '15px', 
                color: '#444', 
                textAlign: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px'
              }}>
                <span style={{ 
                  background: '#667eea',
                  color: 'white',
                  width: '30px',
                  height: '30px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700'
                }}>6</span>
                Simulation Summary Metrics
              </h3>
              <div style={{ 
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '15px'
              }}>
                {Object.entries(results.metrics).map(([key, value]) => (
                  <div key={key} style={{
                    background: '#f8f9fa',
                    borderRadius: '8px',
                    padding: '15px',
                    textAlign: 'center'
                  }}>
                    <div style={{ fontSize: '12px', color: '#666', marginBottom: '5px' }}>
                      {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                    </div>
                    <div style={{ 
                      fontSize: '1.8rem', 
                      fontWeight: '700',
                      color: '#667eea'
                    }}>
                      {typeof value === 'number' ? value.toFixed(2) : value}
                    </div>
                  </div>
                ))}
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
                onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
                onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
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
          
          input:focus, select:focus {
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
          
          @media (max-width: 768px) {
            div[style*="max-width: 1200px"] {
              padding: 20px;
            }
            
            h1 {
              font-size: 2rem;
            }
            
            div[style*="gridTemplateColumns: 1fr 1fr"] {
              gridTemplateColumns: 1fr;
            }
            
            div[style*="gridTemplateColumns: repeat(auto-fit, minmax(500px, 1fr))"] {
              gridTemplateColumns: 1fr;
            }
            
            div[style*="gridTemplateColumns: repeat(auto-fit, minmax(250px, 1fr))"] {
              gridTemplateColumns: 1fr;
            }
            
            div[style*="gridTemplateColumns: repeat(auto-fit, minmax(200px, 1fr))"] {
              gridTemplateColumns: 1fr 1fr;
            }
            
            table {
              font-size: 9px;
            }
            
            th, td {
              padding: 6px !important;
            }
          }
          
          @media (max-width: 480px) {
            div[style*="gridTemplateColumns: repeat(auto-fit, minmax(200px, 1fr))"] {
              gridTemplateColumns: 1fr;
            }
          }
        `}
      </style>
    </div>
  );
}

export default MultiServerSimulation;