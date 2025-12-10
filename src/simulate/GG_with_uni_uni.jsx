import React, { useState } from "react";
import Graph from "./Graph";

function MultiServerSimulation() {
  const [min, setMin] = useState(2.58);
  const [max, setMax] = useState(2.58);
  const [num, setNum] = useState(5);
  const [serverCount, setServerCount] = useState(2);
  const [a, setA] = useState(1);
  const [b, setB] = useState(3);
  const [A, setA1] = useState(55);
  const [C, setC1] = useState(9);
  const [M, setM1] = useState(1994);
  const [Z, setZ1] = useState(10112166);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("input");

  const UniCumulative = (a, b, k) => {
    if (k < a) return 0;
    if (k > b) return 1;
    return (k - a) / (b - a);
  };

  const generatePriority = (A, Z, C, M, a, b, n) => {
    const generatedPriorities = [];
    let currentZ = Z;
    for (let i = 0; i < n; i++) {
      let randomValue = (A * currentZ + C) % M;
      currentZ = randomValue;
      const randomNumber = randomValue / M;
      const priority = Math.round((b - a) * randomNumber + a);
      generatedPriorities.push(priority);
    }
    return generatedPriorities;
  };

  const runSimulation = () => {
    if (!min || !max) {
      alert("Please fill in all required parameters");
      return;
    }
    
    setLoading(true);
    
    setTimeout(() => {
      const ranges = [];
      let previousCp = 0;
      const cpArray = [];
      for (let i = 0; i < num; i++) {
        const cp = UniCumulative(a, b, i);
        ranges.push({ lower: previousCp, upper: cp, minVal: i });
        cpArray.push(cp);
        previousCp = cp;
      }

      const priorities = generatePriority(A, Z, C, M, a, b, cpArray.length);
      const serviceTimes = Array.from({ length: cpArray.length }, () => {
        let service;
        do {
          const randomNumber = Math.random();
          service = Math.round(a + (b - a) * randomNumber);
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
          if (range.lower <= ia && ia < range.upper) {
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
          iaFinal,
          arrival: arrivalTimes[i],
        });
        previousCpForIA = cpVal;
      }

      const server_states = Array.from({ length: serverCount }, () => ({
        remaining_service: 0,
        process: null,
      }));
      const gantt_chart = Array.from({ length: serverCount }, () => []);
      const Finish_Time = Array(cpArray.length).fill(-1);
      const Start_Time = Array(cpArray.length).fill(-1);
      const Turnaround_Time = Array(cpArray.length).fill(0);
      const Waiting_Time = Array(cpArray.length).fill(0);
      const Response_Time = Array(cpArray.length).fill(-1);
      const server_busy_time = Array(serverCount).fill(0);

      const remaining_service = serviceTimes.slice();
      const remaining_processes = new Set([...Array(cpArray.length).keys()]);
      let current_time = 0;

      while (
        remaining_processes.size > 0 ||
        server_states.some((s) => s.remaining_service > 0)
      ) {
        const available_processes = Array.from(remaining_processes).filter(
          (p) => arrivalTimes[p] <= current_time
        );

        server_states.forEach((server_state, i) => {
          if (
            server_state.remaining_service === 0 &&
            available_processes.length > 0
          ) {
            const selected_process = available_processes.reduce(
              (minProcess, p) =>
                priorities[p] < priorities[minProcess] ? p : minProcess,
              available_processes[0]
            );

            available_processes.splice(
              available_processes.indexOf(selected_process),
              1
            );
            remaining_processes.delete(selected_process);

            server_state.process = selected_process;
            server_state.remaining_service = remaining_service[selected_process];
            gantt_chart[i].push(selected_process);

            if (Start_Time[selected_process] === -1) {
              Start_Time[selected_process] = current_time;
              Response_Time[selected_process] =
                current_time - arrivalTimes[selected_process];
            }
          } else if (
            server_state.remaining_service > 0 &&
            available_processes.length > 0
          ) {
            const highest_priority_process = available_processes.reduce(
              (minProcess, p) =>
                priorities[p] < priorities[minProcess] ? p : minProcess,
              available_processes[0]
            );

            const current_process = server_state.process;
            if (
              priorities[highest_priority_process] < priorities[current_process]
            ) {
              remaining_service[current_process] = server_state.remaining_service;
              remaining_processes.add(current_process);

              server_state.process = highest_priority_process;
              server_state.remaining_service =
                remaining_service[highest_priority_process];
              available_processes.splice(
                available_processes.indexOf(highest_priority_process),
                1
              );
              remaining_processes.delete(highest_priority_process);

              gantt_chart[i].push(highest_priority_process);

              if (Start_Time[highest_priority_process] === -1) {
                Start_Time[highest_priority_process] = current_time;
                Response_Time[highest_priority_process] =
                  current_time - arrivalTimes[highest_priority_process];
              }
            } else {
              gantt_chart[i].push(current_process);
            }
          } else {
            gantt_chart[i].push(server_state.process);
          }

          if (server_state.remaining_service > 0) {
            server_state.remaining_service -= 1;
            server_busy_time[i] += 1;
            if (server_state.remaining_service === 0) {
              Finish_Time[server_state.process] = current_time + 1;
              server_state.process = null;
            }
          }
        });

        current_time += 1;
      }

      for (let i = 0; i < cpArray.length; i++) {
        Turnaround_Time[i] = Finish_Time[i] - arrivalTimes[i];
        Waiting_Time[i] = Turnaround_Time[i] - serviceTimes[i];
      }

      const totalServiceTime = serviceTimes.reduce((a, b) => a + b, 0);
      const metrics = {
        avgWT: Waiting_Time.reduce((a, b) => a + b) / cpArray.length,
        avgRT: Response_Time.reduce((a, b) => a + b) / cpArray.length,
        avgTAT: Turnaround_Time.reduce((a, b) => a + b) / cpArray.length,
        avgST: serviceTimes.reduce((a, b) => a + b) / cpArray.length,
        serverUtilization: server_busy_time.map((busy, idx) => ({
          server: idx + 1,
          utilization: (busy / totalServiceTime) * 100,
        })),
      };

      setResults({
        priorities,
        serviceTimes,
        arrivalTimes,
        Start_Time,
        Finish_Time,
        Turnaround_Time,
        Waiting_Time,
        Response_Time,
        metrics,
        patientDetails,
        gantt_chart,
        server_busy_time,
      });
      
      setLoading(false);
      setActiveTab("results");
    }, 800);
  };

  const resetForm = () => {
    setMin(2.58);
    setMax(2.58);
    setNum(5);
    setServerCount(2);
    setA(1);
    setB(3);
    setA1(55);
    setC1(9);
    setM1(1994);
    setZ1(10112166);
    setResults(null);
    setActiveTab("input");
  };

  const calculateExpectedUtilization = () => {
    if (!min || !max || !serverCount) return "0.00";
    const avgArrivalInterval = (Number(min) + Number(max)) / 2;
    const avgServiceTime = (Number(a) + Number(b)) / 2;
    const arrivalRate = 1 / avgArrivalInterval;
    const utilization = (arrivalRate * avgServiceTime) / serverCount;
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
          U/U/S Priority Queue Simulation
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
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              padding: '25px',
              borderRadius: '15px',
              marginBottom: '30px',
              color: 'white',
              boxShadow: '0 10px 30px rgba(245, 87, 108, 0.3)'
            }}>
              <div>
                <h3 style={{ margin: '0 0 10px 0', fontSize: '1.3rem' }}>
                  Uniform/Uniform Priority Queue
                </h3>
                <p style={{ margin: '0', opacity: '0.9', fontSize: '14px' }}>
                  Uniform Arrivals • Uniform Service • Priority Scheduling
                </p>
                {min && max && (
                  <p style={{ margin: '5px 0 0 0', opacity: '0.9', fontSize: '14px' }}>
                    Arrival: U({min}, {max}) • Service: U({a}, {b}) • {serverCount} Server{serverCount > 1 ? 's' : ''}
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
                      value={min}
                      onChange={(e) => setMin(parseFloat(e.target.value))}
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
                      value={max}
                      onChange={(e) => setMax(parseFloat(e.target.value))}
                      min={min ? Number(min) + 0.1 : 0.1}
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
                  Service Distribution (Uniform)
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
                      onChange={(e) => setA(parseInt(e.target.value))}
                      min="1"
                      placeholder="Min service time"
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
                      onChange={(e) => setB(parseInt(e.target.value))}
                      min={a ? Number(a) + 1 : 2}
                      placeholder="Max service time"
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
                      value={serverCount}
                      onChange={(e) => setServerCount(parseInt(e.target.value))}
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

            {/* LCG Parameters Section */}
            <div style={{ 
              background: 'white',
              borderRadius: '12px',
              padding: '25px',
              marginBottom: '30px',
              border: '2px solid #e0e0e0',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}>
              <h3 style={{ 
                margin: '0 0 20px 0', 
                color: '#444',
                display: 'flex',
                alignItems: 'center',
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
                }}>4</span>
                LCG Parameters (Priority Generation)
              </h3>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '15px'
              }}>
                {[
                  { label: 'Multiplier (A)', value: A, onChange: setA1 },
                  { label: 'Increment (C)', value: C, onChange: setC1 },
                  { label: 'Modulus (M)', value: M, onChange: setM1 },
                  { label: 'Seed (Z)', value: Z, onChange: setZ1 },
                ].map((param, idx) => (
                  <div key={idx}>
                    <label style={{ 
                      display: 'block', 
                      marginBottom: '8px',
                      fontWeight: '600',
                      color: '#555'
                    }}>
                      {param.label}:
                    </label>
                    <input
                      type="number"
                      value={param.value}
                      onChange={(e) => param.onChange(parseInt(e.target.value))}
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
                ))}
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
                disabled={loading || !min || !max}
                style={{
                  flex: '2',
                  padding: '15px',
                  background: loading || !min || !max 
                    ? '#cccccc' 
                    : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  fontSize: '18px',
                  cursor: loading || !min || !max ? 'not-allowed' : 'pointer',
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
              background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
              borderRadius: '15px',
              color: 'white',
              boxShadow: '0 10px 30px rgba(79, 172, 254, 0.3)'
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '15px' }}>
                <div style={{ fontSize: '2rem' }}>📊</div>
                <div>
                  <p style={{ margin: '0 0 10px 0', fontWeight: '600' }}>
                    U/U/S Priority Queue Information
                  </p>
                  <p style={{ margin: '0', opacity: '0.9', fontSize: '14px' }}>
                    This simulation models a multi-server queueing system with uniform interarrival times (U) 
                    and uniform service times (U). The system uses preemptive priority-based scheduling with 
                    lower priority numbers indicating higher priority. The Linear Congruential Generator (LCG) 
                    algorithm generates random priorities for each patient.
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
                borderBottom: '2px solid #e0e0e0'
              }}>
                Server Utilization
              </h2>
              <div style={{ 
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '15px'
              }}>
                {results.metrics.serverUtilization.map((util, idx) => (
                  <div key={idx} style={{
                    background: `linear-gradient(135deg, ${util.utilization > 80 ? '#f093fb' : '#4facfe'} 0%, ${util.utilization > 80 ? '#f5576c' : '#00f2fe'} 100%)`,
                    borderRadius: '12px',
                    padding: '20px',
                    textAlign: 'center',
                    color: 'white',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                    transform: 'translateY(0)',
                    transition: 'transform 0.3s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.target.style.transform = 'translateY(-5px)'}
                  onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
                  >
                    <div style={{ fontSize: '1.5rem', marginBottom: '10px', fontWeight: '600' }}>
                      Server {idx + 1}
                    </div>
                    <div style={{ fontSize: '2.5rem', fontWeight: '700' }}>
                      {util.utilization.toFixed(1)}%
                    </div>
                    <div style={{ fontSize: '0.9rem', opacity: '0.9', marginTop: '5px' }}>
                      Utilization
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Gantt Chart */}
            <div style={{ marginBottom: '30px' }}>
              <h2 style={{ 
                color: '#444', 
                marginBottom: '20px',
                paddingBottom: '10px',
                borderBottom: '2px solid #e0e0e0'
              }}>
                Server Gantt Chart
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {results.gantt_chart.map((chart, idx) => (
                  <div key={idx} style={{
                    background: 'white',
                    borderRadius: '12px',
                    padding: '20px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    borderLeft: `5px solid #667eea`
                  }}>
                    <div style={{ 
                      fontSize: '1.2rem', 
                      fontWeight: '600',
                      color: '#667eea',
                      marginBottom: '15px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px'
                    }}>
                      <div style={{
                        background: '#667eea',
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
                      Server {idx + 1} Timeline
                    </div>
                    <div style={{ 
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '8px',
                      padding: '10px',
                      background: '#f8f9fa',
                      borderRadius: '8px'
                    }}>
                      {chart.map((process, pIdx) => (
                        <div key={pIdx} style={{
                          padding: '10px 15px',
                          background: process !== null 
                            ? `hsl(${(process * 50) % 360}, 70%, 70%)`
                            : '#e0e0e0',
                          borderRadius: '8px',
                          fontWeight: '600',
                          color: '#333',
                          minWidth: '45px',
                          textAlign: 'center',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                          position: 'relative',
                          overflow: 'hidden'
                        }}>
                          {process !== null ? (
                            <>
                              <div style={{ fontSize: '12px' }}>P{process + 1}</div>
                              <div style={{ 
                                fontSize: '10px',
                                opacity: '0.7',
                                marginTop: '2px'
                              }}>
                                Pr{results.priorities[process]}
                              </div>
                            </>
                          ) : 'Idle'}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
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
                  }}>1</span>
                  Arrival & Service Details
                </h3>
                <div style={{ overflowX: 'auto', maxHeight: '400px' }}>
                  <table style={{ 
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontSize: '12px'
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
                        <th style={{ padding: '10px', textAlign: 'center', fontWeight: '600' }}>Priority</th>
                        <th style={{ padding: '10px', textAlign: 'center', fontWeight: '600' }}>IA Final</th>
                        <th style={{ padding: '10px', textAlign: 'center', fontWeight: '600' }}>Arrival</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.patientDetails.map((detail, i) => {
                        const priority = results.priorities[i];
                        const priorityColor = priority === 1 ? '#ff4444' : 
                                           priority === 2 ? '#ff8800' : 
                                           priority === 3 ? '#ffbb33' : '#4CAF50';
                        return (
                          <tr key={i} style={{ 
                            borderBottom: '1px solid #e0e0e0',
                            background: i % 2 === 0 ? '#f9f9f9' : 'white',
                            transition: 'background 0.2s ease'
                          }}>
                            <td style={{ padding: '10px', textAlign: 'center', fontWeight: '500' }}>{i + 1}</td>
                            <td style={{ padding: '10px', textAlign: 'center' }}>{detail.serviceTime}</td>
                            <td style={{ padding: '10px', textAlign: 'center' }}>
                              <span style={{
                                display: 'inline-block',
                                padding: '4px 8px',
                                background: priorityColor,
                                color: 'white',
                                borderRadius: '15px',
                                fontWeight: '600',
                                fontSize: '11px',
                                minWidth: '30px'
                              }}>
                                {priority}
                              </span>
                            </td>
                            <td style={{ padding: '10px', textAlign: 'center' }}>{detail.iaFinal}</td>
                            <td style={{ padding: '10px', textAlign: 'center' }}>{detail.arrival}</td>
                          </tr>
                        );
                      })}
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
                  }}>2</span>
                  Performance Metrics
                </h3>
                <div style={{ overflowX: 'auto', maxHeight: '400px' }}>
                  <table style={{ 
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontSize: '12px'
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
                        <th style={{ padding: '10px', textAlign: 'center', fontWeight: '600' }}>Waiting</th>
                        <th style={{ padding: '10px', textAlign: 'center', fontWeight: '600' }}>Response</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.Start_Time.map((startTime, i) => (
                        <tr key={i} style={{ 
                          borderBottom: '1px solid #e0e0e0',
                          background: i % 2 === 0 ? '#f9f9f9' : 'white'
                        }}>
                          <td style={{ padding: '10px', textAlign: 'center', fontWeight: '500' }}>{i + 1}</td>
                          <td style={{ padding: '10px', textAlign: 'center' }}>{startTime}</td>
                          <td style={{ padding: '10px', textAlign: 'center' }}>{results.Finish_Time[i]}</td>
                          <td style={{ padding: '10px', textAlign: 'center', fontWeight: '500' }}>{results.Turnaround_Time[i]}</td>
                          <td style={{ padding: '10px', textAlign: 'center', color: results.Waiting_Time[i] > 10 ? '#ff4444' : '#4CAF50' }}>
                            {results.Waiting_Time[i]}
                          </td>
                          <td style={{ padding: '10px', textAlign: 'center', color: results.Response_Time[i] > 10 ? '#ff4444' : '#4CAF50' }}>
                            {results.Response_Time[i]}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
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
                      title="Arrival Times"
                      labels={results.patientDetails.map((_, i) => `P${i + 1}`)}
                      data={results.arrivalTimes}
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
                      labels={results.metrics.serverUtilization.map(u => `S${u.server}`)}
                      data={results.metrics.serverUtilization.map(u => u.utilization)}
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
              font-size: 10px;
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