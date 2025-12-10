import React, { useState } from "react";
import Graph from "./Graph";

function MultiServerSimulation() {
  const [lambda, setLambda] = useState(2.96);
  const [mu, setMu] = useState(5);
  const [sd, setSd] = useState(1);
  const [num, setNum] = useState(5);
  const [server, setServer] = useState(2);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const ExpCumulative = (lamb, k) => {
    let cumulativeProb = 0;
    for (let x = 0; x <= k; x++) {
      const m = 1 / lamb;
      const prob = 1 - Math.exp(-m * x);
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
        const cp = ExpCumulative(lambda, i);
        if(cp > 1){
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
          // Box-Muller transform for normal distribution
          const z = Math.cos(2 * Math.PI * r1) * Math.sqrt(-2 * Math.log(r2));
          service = Math.round(mu + sd * z);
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
        const cpVal = ExpCumulative(lambda, i);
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
      const serverTasks = Array(server).fill(0).map(() => []);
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
        overallUtilization: (serverUtilization.reduce((a, b) => a + b, 0) / server).toFixed(2),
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
        patientDetailsArray: patientDetails,
      });
      setLoading(false);
    }, 800);
  };

  const resetForm = () => {
    setLambda(2.96);
    setMu(5);
    setSd(1);
    setNum(5);
    setServer(2);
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
          Multi-Server Queue Simulation (G/G/S)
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
                G/G/{server} Queue • λ: {lambda} • N(μ={mu}, σ={sd})
              </p>
              <p style={{ margin: '5px 0 0 0', opacity: '0.9' }}>
                Exponential arrivals • Normal service times • {server} servers
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '1.8rem', fontWeight: '700' }}>{results?.metrics?.overallUtilization || '0.00'}%</div>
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
              Service Mean (μ):
            </label>
            <input
              type="number"
              value={mu}
              onChange={(e) => setMu(parseFloat(e.target.value))}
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
              Standard Deviation (σ):
            </label>
            <input
              type="number"
              value={sd}
              onChange={(e) => setSd(parseFloat(e.target.value))}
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
              value={server}
              onChange={(e) => setServer(parseInt(e.target.value))}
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
              animation: 'fadeIn 0.6s ease-out 0.8s both'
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
              animation: 'fadeIn 0.6s ease-out 0.9s both'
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
                    Total Patients: {results.patientDetails.serviceTimes.length} • Servers: {server}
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
                Interarrival Time Details
              </h3>
              <div style={{ overflowX: 'auto', borderRadius: '10px', boxShadow: '0 5px 15px rgba(0,0,0,0.1)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Patient #</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Service Time</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>CP Lookup</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>CP</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>MIN</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>IA RANGE</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>IA FINAL</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>ARRIVAL</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.patientDetailsArray?.map((detail, i) => (
                      <tr key={i} style={{ 
                        background: i % 2 === 0 ? '#f8f9fa' : 'white',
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
                Patient Processing Timeline
              </h3>
              <div style={{ overflowX: 'auto', borderRadius: '10px', boxShadow: '0 5px 15px rgba(0,0,0,0.1)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', color: 'white' }}>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Patient #</th>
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
                    {results.patientDetails.arrivalTimes.map((_, i) => (
                      <tr key={i} style={{ 
                        background: i % 2 === 0 ? '#f8f9fa' : 'white',
                        transition: 'background 0.3s ease'
                      }}>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{i + 1}</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{results.patientDetails.arrivalTimes[i]}</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{results.patientDetails.serviceTimes[i]}</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{results.patientDetails.Start_Time[i]}</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{results.patientDetails.Finish_Time[i]}</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{results.patientDetails.Turnaround_Time[i]}</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{results.patientDetails.Waiting_Time[i]}</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{results.patientDetails.Response_Time[i]}</td>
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
                        <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #667eea' }}>Server #</th>
                        <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #667eea' }}>Utilization (%)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.serverUtilization.map((utilization, i) => (
                        <tr key={i}>
                          <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>Server {i + 1}</td>
                          <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>
                            <div style={{ 
                              background: 'linear-gradient(90deg, #667eea, #764ba2)', 
                              width: `${Math.min(utilization, 100)}%`,
                              height: '20px',
                              borderRadius: '5px',
                              color: 'white',
                              display: 'flex',
                              alignItems: 'center',
                              paddingLeft: '10px',
                              fontWeight: '600'
                            }}>
                              {utilization.toFixed(2)}%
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
                      <tr>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0', fontWeight: '600' }}>Overall Server Utilization</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0' }}>{results.metrics.overallUtilization}%</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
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
                labels={results.patientDetails.serviceTimes.map(
                  (_, i) => `Patient ${i + 1}`
                )}
                data={results.patientDetails.iaFinal}
              />
              <Graph
                title="Arrival Times"
                labels={results.patientDetails.serviceTimes.map(
                  (_, i) => `Patient ${i + 1}`
                )}
                data={results.patientDetails.arrivalTimes}
              />
              <Graph
                title="Waiting Times"
                labels={results.patientDetails.serviceTimes.map(
                  (_, i) => `Patient ${i + 1}`
                )}
                data={results.patientDetails.Waiting_Time}
              />
              <Graph
                title="Turnaround Times"
                labels={results.patientDetails.serviceTimes.map(
                  (_, i) => `Patient ${i + 1}`
                )}
                data={results.patientDetails.Turnaround_Time}
              />
              <Graph
                title="Response Times"
                labels={results.patientDetails.serviceTimes.map(
                  (_, i) => `Patient ${i + 1}`
                )}
                data={results.patientDetails.Response_Time}
              />
              <Graph
                title="Server Utilization"
                labels={results.serverUtilization.map(
                  (_, i) => `Server ${i + 1}`
                )}
                data={results.serverUtilization}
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