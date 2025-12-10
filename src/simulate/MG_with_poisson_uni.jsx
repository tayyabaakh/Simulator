import React, { useState } from "react";
import Graph from "./Graph";

function MultiServerSimulation() {
  const [lambda, setLambda] = useState(2.96);
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(5);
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

  const factorial = (n) => (n <= 1 ? 1 : n * factorial(n - 1));

  const poissonCumulative = (lamb, k) => {
    let cumulativeProb = 0;
    for (let x = 0; x <= k; x++) {
      const prob = (Math.exp(-lamb) * Math.pow(lamb, x)) / factorial(x);
      cumulativeProb += prob;
    }
    return cumulativeProb;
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
    setLoading(true);
    
    setTimeout(() => {
      const ranges = [];
      let previousCp = 0;
      const cpArray = [];
      for (let i = 0; i < num; i++) {
        const cp = poissonCumulative(lambda, i);
        if (cp > 1){
          break;
        }
        ranges.push({ lower: previousCp, upper: cp, minVal: i });
        cpArray.push(cp);
        previousCp = cp;
      }
      
      const priorities = generatePriority(A, Z, C, M, a, b, cpArray.length);
      const serviceTimes = Array.from({ length: cpArray.length }, () => {
        let service;
        do {
          const randomNumber = Math.random();
          service = Math.round(min + (max - min) * randomNumber);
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

      interArrival.slice(0, cpArray.length).forEach((ia) => {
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
        const cpVal = poissonCumulative(lambda, i);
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
          utilization: totalServiceTime > 0 ? (busy / totalServiceTime) * 100 : 0,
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
    }, 800);
  };

  const resetForm = () => {
    setLambda(2.96);
    setMin(1);
    setMax(5);
    setNum(5);
    setServerCount(2);
    setA(1);
    setB(3);
    setA1(55);
    setC1(9);
    setM1(1994);
    setZ1(10112166);
    setResults(null);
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
          Multi-Server Queue Simulation (M/U/S with Priority)
        </h1>

        <div style={{ 
          background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
          padding: '20px',
          borderRadius: '15px',
          marginBottom: '30px',
          color: 'white',
          animation: 'fadeIn 0.6s ease-out 0.2s both',
          boxShadow: '0 10px 30px rgba(245, 87, 108, 0.3)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
            <div>
              <h3 style={{ margin: '0 0 10px 0', fontSize: '1.2rem' }}>Queue Configuration</h3>
              <p style={{ margin: '0', opacity: '0.9' }}>
                M/U/{serverCount} Queue • λ: {lambda} • Uniform({min}, {max})
              </p>
              <p style={{ margin: '5px 0 0 0', opacity: '0.9' }}>
                Poisson arrivals • Uniform service times • Priority-based preemptive
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '1.8rem', fontWeight: '700' }}>
                {results ? `${(results.metrics.serverUtilization.reduce((acc, util) => acc + util.utilization, 0) / serverCount).toFixed(1)}%` : '0.0%'}
              </div>
              <div style={{ opacity: '0.9' }}>Avg Server Utilization</div>
            </div>
          </div>
        </div>

        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '20px',
          marginBottom: '30px'
        }}>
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
              value={lambda}
              onChange={(e) => setLambda(parseFloat(e.target.value))}
              min="0.1"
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
              Service Time Min (a):
            </label>
            <input
              type="number"
              value={min}
              onChange={(e) => setMin(parseFloat(e.target.value))}
              min="1"
              step="1"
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

          <div style={{ animation: 'fadeIn 0.6s ease-out 0.5s both' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '8px',
              fontWeight: '600',
              color: '#555'
            }}>
              Service Time Max (b):
            </label>
            <input
              type="number"
              value={max}
              onChange={(e) => setMax(parseFloat(e.target.value))}
              min="1"
              step="1"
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

          <div style={{ animation: 'fadeIn 0.6s ease-out 0.6s both' }}>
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

          <div style={{ animation: 'fadeIn 0.6s ease-out 0.7s both' }}>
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
          <div style={{ animation: 'fadeIn 0.6s ease-out 0.8s both' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '8px',
              fontWeight: '600',
              color: '#555'
            }}>
              Priority Range Parameters:
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <input
                  type="number"
                  value={a}
                  onChange={(e) => setA(parseInt(e.target.value))}
                  placeholder="Priority min (a)"
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '2px solid #e0e0e0',
                    borderRadius: '8px',
                    fontSize: '14px'
                  }}
                />
              </div>
              <div>
                <input
                  type="number"
                  value={b}
                  onChange={(e) => setB(parseInt(e.target.value))}
                  placeholder="Priority max (b)"
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '2px solid #e0e0e0',
                    borderRadius: '8px',
                    fontSize: '14px'
                  }}
                />
              </div>
            </div>
          </div>

          <div style={{ animation: 'fadeIn 0.6s ease-out 0.9s both' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '8px',
              fontWeight: '600',
              color: '#555'
            }}>
              LCG Parameters (A, C):
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <input
                  type="number"
                  value={A}
                  onChange={(e) => setA1(parseInt(e.target.value))}
                  placeholder="A"
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '2px solid #e0e0e0',
                    borderRadius: '8px',
                    fontSize: '14px'
                  }}
                />
              </div>
              <div>
                <input
                  type="number"
                  value={C}
                  onChange={(e) => setC1(parseInt(e.target.value))}
                  placeholder="C"
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '2px solid #e0e0e0',
                    borderRadius: '8px',
                    fontSize: '14px'
                  }}
                />
              </div>
            </div>
          </div>

          <div style={{ animation: 'fadeIn 0.6s ease-out 1s both' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '8px',
              fontWeight: '600',
              color: '#555'
            }}>
              LCG Parameters (M, Z):
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <input
                  type="number"
                  value={M}
                  onChange={(e) => setM1(parseInt(e.target.value))}
                  placeholder="M"
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '2px solid #e0e0e0',
                    borderRadius: '8px',
                    fontSize: '14px'
                  }}
                />
              </div>
              <div>
                <input
                  type="number"
                  value={Z}
                  onChange={(e) => setZ1(parseInt(e.target.value))}
                  placeholder="Z"
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '2px solid #e0e0e0',
                    borderRadius: '8px',
                    fontSize: '14px'
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        <div style={{ 
          display: 'flex',
          gap: '15px',
          marginTop: '20px',
          marginBottom: '30px'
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
              overflow: 'hidden',
              animation: 'fadeIn 0.6s ease-out 1.1s both'
            }}
            onMouseEnter={(e) => !loading && (e.target.style.transform = 'translateY(-2px)')}
            onMouseLeave={(e) => !loading && (e.target.style.transform = 'translateY(0)')}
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
              transition: 'all 0.3s ease',
              animation: 'fadeIn 0.6s ease-out 1.2s both'
            }}
            onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
            onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
          >
            Reset
          </button>
        </div>

        {results && (
          <div style={{ animation: 'fadeIn 0.8s ease-out' }}>
            <div style={{ 
              background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
              padding: '25px',
              borderRadius: '15px',
              marginBottom: '30px',
              color: 'white',
              boxShadow: '0 10px 30px rgba(79, 172, 254, 0.3)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
                <div>
                  <h2 style={{ margin: '0 0 10px 0', fontSize: '1.5rem' }}>Simulation Results</h2>
                  <p style={{ margin: '0 0 5px 0', opacity: '0.9' }}>
                    Total Patients: {results.patientDetails.length} • Servers: {serverCount}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '20px', textAlign: 'center' }}>
                  <div>
                    <div style={{ fontSize: '1.8rem', fontWeight: '700' }}>{results.metrics.avgWT.toFixed(2)}</div>
                    <div style={{ opacity: '0.9', fontSize: '0.9rem' }}>Avg Waiting Time</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '1.8rem', fontWeight: '700' }}>{results.metrics.avgRT.toFixed(2)}</div>
                    <div style={{ opacity: '0.9', fontSize: '0.9rem' }}>Avg Response Time</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '1.8rem', fontWeight: '700' }}>{results.metrics.avgTAT.toFixed(2)}</div>
                    <div style={{ opacity: '0.9', fontSize: '0.9rem' }}>Avg Turnaround Time</div>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ color: '#555', marginBottom: '15px', borderBottom: '2px solid #667eea', paddingBottom: '8px' }}>
                Patient Details with Interarrival Information
              </h3>
              <div style={{ overflowX: 'auto', borderRadius: '10px', boxShadow: '0 5px 15px rgba(0,0,0,0.1)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Patient No</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Service Time</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>CP Lookup</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>CP</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Min</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>IA Range</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>IA Final</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Arrival</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.patientDetails.map((detail, idx) => (
                      <tr key={idx} style={{ 
                        background: idx % 2 === 0 ? '#f8f9fa' : 'white',
                        transition: 'background 0.3s ease'
                      }}>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{detail.patientNo}</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{detail.serviceTime}</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{detail.cpLookup}</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{detail.cp}</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{detail.min}</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{detail.iaRange}</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{detail.iaFinal}</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{detail.arrival}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ color: '#555', marginBottom: '15px', borderBottom: '2px solid #667eea', paddingBottom: '8px' }}>
                Patient Processing Timeline with Priority
              </h3>
              <div style={{ overflowX: 'auto', borderRadius: '10px', boxShadow: '0 5px 15px rgba(0,0,0,0.1)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', color: 'white' }}>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Patient #</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Priority</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Arrival Time</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Service Time</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Start Time</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Finish Time</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Turnaround Time</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Waiting Time</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Response Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.Start_Time.map((startTime, i) => (
                      <tr key={i} style={{ 
                        background: i % 2 === 0 ? '#f8f9fa' : 'white',
                        transition: 'background 0.3s ease'
                      }}>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{i + 1}</td>
                        <td style={{ 
                          padding: '12px', 
                          borderBottom: '1px solid #e0e0e0',
                          background: `hsl(${(results.priorities[i] * 30) % 360}, 80%, 90%)`,
                          fontWeight: '600',
                          textAlign: 'center'
                        }}>{results.priorities[i]}</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{results.arrivalTimes[i]}</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{results.serviceTimes[i]}</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{startTime}</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{results.Finish_Time[i]}</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{results.Turnaround_Time[i]}</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{results.Waiting_Time[i]}</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{results.Response_Time[i]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '30px', marginBottom: '30px' }}>
              <div>
                <h3 style={{ color: '#555', marginBottom: '15px', borderBottom: '2px solid #667eea', paddingBottom: '8px' }}>
                  Server Utilization
                </h3>
                <div style={{ background: 'white', borderRadius: '10px', padding: '20px', boxShadow: '0 5px 15px rgba(0,0,0,0.1)' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #667eea' }}>Server</th>
                        <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #667eea' }}>Utilization (%)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.metrics.serverUtilization.map((util, idx) => (
                        <tr key={idx}>
                          <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>Server {idx + 1}</td>
                          <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>
                            <div style={{ 
                              background: 'linear-gradient(90deg, #667eea, #764ba2)', 
                              width: `${Math.min(util.utilization, 100)}%`,
                              height: '20px',
                              borderRadius: '5px',
                              color: 'white',
                              display: 'flex',
                              alignItems: 'center',
                              paddingLeft: '10px',
                              fontWeight: '600'
                            }}>
                              {util.utilization.toFixed(2)}%
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h3 style={{ color: '#555', marginBottom: '15px', borderBottom: '2px solid #667eea', paddingBottom: '8px' }}>
                  Performance Metrics
                </h3>
                <div style={{ background: 'white', borderRadius: '10px', padding: '20px', boxShadow: '0 5px 15px rgba(0,0,0,0.1)' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #667eea' }}>Metric</th>
                        <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #667eea' }}>Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0', fontWeight: '600' }}>Average Waiting Time</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{results.metrics.avgWT.toFixed(2)}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0', fontWeight: '600' }}>Average Response Time</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{results.metrics.avgRT.toFixed(2)}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0', fontWeight: '600' }}>Average Turnaround Time</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{results.metrics.avgTAT.toFixed(2)}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0', fontWeight: '600' }}>Average Service Time</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{results.metrics.avgST.toFixed(2)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ color: '#555', marginBottom: '15px', borderBottom: '2px solid #667eea', paddingBottom: '8px' }}>
                Gantt Chart
              </h3>
              <div style={{ background: 'white', borderRadius: '10px', padding: '20px', boxShadow: '0 5px 15px rgba(0,0,0,0.1)' }}>
                {results.gantt_chart.map((chart, idx) => (
                  <div
                    key={idx}
                    style={{
                      marginBottom: '15px',
                      padding: '15px',
                      background: '#f8f9fa',
                      borderRadius: '8px',
                      border: '1px solid #e0e0e0'
                    }}
                  >
                    <h4 style={{ margin: '0 0 10px 0', color: '#667eea' }}>Server {idx + 1}</h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                      {chart.map((process, i) => (
                        <span
                          key={i}
                          style={{
                            background: process !== null ? `hsl(${(results.priorities[process] * 50) % 360}, 70%, 80%)` : '#f0f0f0',
                            padding: '5px 10px',
                            borderRadius: '4px',
                            border: '1px solid #ddd',
                            fontSize: '14px',
                            fontWeight: '500',
                            opacity: process !== null ? 1 : 0.5
                          }}
                        >
                          {process !== null ? `P${process + 1}(P${results.priorities[process]})` : 'Idle'}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <h3 style={{ color: '#555', marginBottom: '20px', borderBottom: '2px solid #667eea', paddingBottom: '8px' }}>
              Performance Graphs
            </h3>
            <div style={{ 
              display: "grid", 
              gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", 
              gap: "20px",
              marginBottom: '30px'
            }}>
              <Graph
                title="Interarrival Times"
                labels={results.patientDetails.map((_, i) => `Patient ${i + 1}`)}
                data={results.patientDetails.map((detail) => detail.iaFinal)}
                type="bar"
              />
              <Graph
                title="Arrival Times"
                labels={results.patientDetails.map((_, i) => `Patient ${i + 1}`)}
                data={results.arrivalTimes}
                type="bar"
              />
              <Graph
                title="Waiting Times"
                labels={results.patientDetails.map((_, i) => `Patient ${i + 1}`)}
                data={results.Waiting_Time}
                type="bar"
              />
              <Graph
                title="Turnaround Times"
                labels={results.patientDetails.map((_, i) => `Patient ${i + 1}`)}
                data={results.Turnaround_Time}
                type="bar"
              />
              <Graph
                title="Response Times"
                labels={results.patientDetails.map((_, i) => `Patient ${i + 1}`)}
                data={results.Response_Time}
                type="bar"
              />
              <Graph
                title="Server Utilization"
                labels={results.metrics.serverUtilization.map(
                  (util) => `Server ${util.server}`
                )}
                data={results.metrics.serverUtilization.map(
                  (util) => util.utilization
                )}
                type="bar"
              />
            </div>
          </div>
        )}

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
            
            @media (max-width: 768px) {
              div[style*="max-width: 1200px"] {
                padding: 25px;
              }
              
              h1 {
                font-size: 2rem;
              }
              
              div[style*="gridTemplateColumns"] {
                gridTemplateColumns: 1fr;
              }
              
              div[style*="display: 'grid'"] {
                gridTemplateColumns: 1fr !important;
              }
            }
          `}
        </style>
      </div>
    </div>
  );
}

export default MultiServerSimulation;