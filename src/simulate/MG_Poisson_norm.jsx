import React, { useState } from "react";
import Graph from "./Graph";

function MultiServerSimulation() {
  const [lambda, setLambda] = useState(2.96);
  const [mu, setMu] = useState(2.58);
  const [sd, setSd] = useState(1.5);
  const [num, setNum] = useState(5);
  const [server, setServer] = useState(2);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("input");

  const poissonCumulative = (lamb, k) => {
    let cumulativeProb = 0;
    for (let x = 0; x <= k; x++) {
      const prob = (Math.exp(-lamb) * Math.pow(lamb, x)) / factorial(x);
      cumulativeProb += prob;
    }
    return cumulativeProb;
  };

  const factorial = (n) => (n <= 1 ? 1 : n * factorial(n - 1));

  const runSimulation = () => {
    setLoading(true);
    
    setTimeout(() => {
      const ranges = [];
      let previousCp = 0;
      const cpArray = [];
      for (let i = 0; i < num; i++) {
        const cp = poissonCumulative(lambda, i);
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
        (busyTime, idx) => ({
          server: idx + 1,
          utilization: (busyTime / totalServiceTime) * 100
        })
      );

      const metrics = {
        avgWT: Waiting_Time.reduce((a, b) => a + b) / cpArray.length,
        avgRT: Response_Time.reduce((a, b) => a + b) / cpArray.length,
        avgTAT: Turnaround_Time.reduce((a, b) => a + b) / cpArray.length,
        avgST: serviceTimes.reduce((a, b) => a + b) / cpArray.length,
        overallUtilization: serverUtilization.reduce((a, b) => a + b.utilization, 0) / server,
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
    setSd(1.5);
    setNum(5);
    setServer(2);
    setResults(null);
    setActiveTab("input");
  };

  const theoreticalUtilization = lambda && mu && server 
    ? (lambda / (server * mu)).toFixed(3)
    : '0.000';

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
          M/G/S Queue Simulation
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
                    M/G/{server} Queue System
                  </p>
                  <p style={{ margin: '5px 0 0 0', opacity: '0.9' }}>
                    Poisson Arrivals • Normal Service • FCFS Scheduling
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '2.5rem', fontWeight: '700' }}>{theoreticalUtilization}</div>
                  <div style={{ opacity: '0.9' }}>Theoretical Utilization (ρ)</div>
                </div>
              </div>
            </div>

            {/* Service Distribution Section */}
            <div style={{ 
              background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
              padding: '25px',
              borderRadius: '15px',
              marginBottom: '30px',
              color: 'white',
              boxShadow: '0 10px 30px rgba(79, 172, 254, 0.3)'
            }}>
              <h3 style={{ 
                margin: '0 0 20px 0', 
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <span style={{ 
                  background: 'white',
                  color: '#4facfe',
                  width: '30px',
                  height: '30px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700'
                }}>1</span>
                Service Distribution Parameters (Normal Distribution)
              </h3>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '20px'
              }}>
                <div>
                  <label style={{ 
                    display: 'block', 
                    marginBottom: '8px',
                    fontWeight: '600'
                  }}>
                    Mean (μ):
                  </label>
                  <input
                    type="number"
                    value={mu}
                    onChange={(e) => setMu(parseFloat(e.target.value))}
                    step="0.01"
                    min="0.1"
                    style={{
                      width: '100%',
                      padding: '12px 15px',
                      border: 'none',
                      borderRadius: '10px',
                      fontSize: '16px',
                      outline: 'none'
                    }}
                  />
                </div>
                <div>
                  <label style={{ 
                    display: 'block', 
                    marginBottom: '8px',
                    fontWeight: '600'
                  }}>
                    Standard Deviation (σ):
                  </label>
                  <input
                    type="number"
                    value={sd}
                    onChange={(e) => setSd(parseFloat(e.target.value))}
                    step="0.01"
                    min="0.1"
                    style={{
                      width: '100%',
                      padding: '12px 15px',
                      border: 'none',
                      borderRadius: '10px',
                      fontSize: '16px',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Queue Parameters */}
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '20px',
              marginBottom: '30px'
            }}>
              {[
                {
                  label: 'Arrival Rate (λ):',
                  value: lambda,
                  onChange: (e) => setLambda(parseFloat(e.target.value)),
                  step: '0.01',
                  min: '0.1',
                  animation: 'fadeIn 0.6s ease-out 0.2s both'
                },
                {
                  label: 'Number of Patients:',
                  value: num,
                  onChange: (e) => setNum(parseInt(e.target.value)),
                  min: '1',
                  max: '1000',
                  animation: 'fadeIn 0.6s ease-out 0.3s both'
                },
                {
                  label: 'Number of Servers:',
                  value: server,
                  onChange: (e) => setServer(parseInt(e.target.value)),
                  min: '1',
                  max: '10',
                  animation: 'fadeIn 0.6s ease-out 0.4s both'
                },
              ].map((input, idx) => (
                <div key={idx} style={input.animation ? { animation: input.animation } : {}}>
                  <label style={{ 
                    display: 'block', 
                    marginBottom: '8px',
                    fontWeight: '600',
                    color: '#555'
                  }}>
                    {input.label}
                  </label>
                  <input
                    type="number"
                    value={input.value}
                    onChange={input.onChange}
                    step={input.step}
                    min={input.min}
                    max={input.max}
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

            {/* Info Box */}
            <div style={{ 
              marginTop: '30px',
              padding: '20px',
              background: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
              borderRadius: '15px',
              color: '#333'
            }}>
              <p style={{ margin: '0 0 10px 0', fontWeight: '600' }}>
                📊 M/G/S Queue Information
              </p>
              <p style={{ margin: '0', fontSize: '14px' }}>
                This simulation models a multi-server queueing system with Poisson arrivals and 
                normally distributed service times. The system uses FCFS (First-Come-First-Served) 
                scheduling across multiple servers. Service times follow a Normal distribution 
                with the specified mean and standard deviation.
              </p>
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
                {results.serverUtilization.map((util, idx) => (
                  <div key={idx} style={{
                    background: `linear-gradient(135deg, ${util.utilization > 80 ? '#f093fb' : '#4facfe'} 0%, ${util.utilization > 80 ? '#f5576c' : '#00f2fe'} 100%)`,
                    borderRadius: '12px',
                    padding: '20px',
                    textAlign: 'center',
                    color: 'white',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                    transform: 'translateY(0)',
                    transition: 'transform 0.3s ease'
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

            {/* Patient Details Table */}
            <div style={{ 
              overflowX: 'auto',
              marginBottom: '30px',
              borderRadius: '12px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              border: '1px solid #e0e0e0'
            }}>
              <div style={{ 
                padding: '15px 20px', 
                background: '#667eea', 
                margin: '0',
                color: 'white',
                fontWeight: '600',
                fontSize: '1.1rem',
                borderTopLeftRadius: '12px',
                borderTopRightRadius: '12px'
              }}>
                Patient Details
              </div>
              <table style={{ 
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '14px'
              }}>
                <thead style={{ background: '#f8f9fa' }}>
                  <tr>
                    <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: '#444' }}>#</th>
                    <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: '#444' }}>Arrival</th>
                    <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: '#444' }}>Service</th>
                    <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: '#444' }}>Start</th>
                    <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: '#444' }}>Finish</th>
                    <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: '#444' }}>TAT</th>
                    <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: '#444' }}>Waiting</th>
                    <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: '#444' }}>Response</th>
                  </tr>
                </thead>
                <tbody>
                  {results.patientDetails.arrivalTimes.map((_, i) => (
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
                      <td style={{ padding: '12px', textAlign: 'center', color: results.patientDetails.Waiting_Time[i] > results.metrics.avgWT ? '#ff4444' : '#4CAF50' }}>
                        {results.patientDetails.Waiting_Time[i]}
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center', color: results.patientDetails.Response_Time[i] > results.metrics.avgRT ? '#ff4444' : '#4CAF50' }}>
                        {results.patientDetails.Response_Time[i]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* IA Information Table */}
            <div style={{ 
              overflowX: 'auto',
              marginBottom: '30px',
              borderRadius: '12px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              border: '1px solid #e0e0e0'
            }}>
              <div style={{ 
                padding: '15px 20px', 
                background: '#764ba2', 
                margin: '0',
                color: 'white',
                fontWeight: '600',
                fontSize: '1.1rem',
                borderTopLeftRadius: '12px',
                borderTopRightRadius: '12px'
              }}>
                Interarrival Information
              </div>
              <table style={{ 
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '13px'
              }}>
                <thead style={{ background: '#f0f0f0' }}>
                  <tr>
                    <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: '#444' }}>#</th>
                    <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: '#444' }}>Service Time</th>
                    <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: '#444' }}>CP Lookup</th>
                    <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: '#444' }}>CP</th>
                    <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: '#444' }}>MIN</th>
                    <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: '#444' }}>IA RANGE</th>
                    <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: '#444' }}>IA FINAL</th>
                    <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: '#444' }}>ARRIVAL</th>
                  </tr>
                </thead>
                <tbody>
                  {results.patientDetails.serviceTimes.map((_, i) => (
                    <tr key={i} style={{ 
                      borderBottom: '1px solid #e0e0e0',
                      background: i % 2 === 0 ? '#f9f9f9' : 'white'
                    }}>
                      <td style={{ padding: '12px', textAlign: 'center', fontWeight: '500' }}>{i + 1}</td>
                      <td style={{ padding: '12px', textAlign: 'center' }}>{results.patientDetails.serviceTimes[i]}</td>
                      <td style={{ padding: '12px', textAlign: 'center', fontFamily: 'monospace' }}>{results.patientDetails.cpLookup[i]}</td>
                      <td style={{ padding: '12px', textAlign: 'center', fontFamily: 'monospace' }}>{results.patientDetails.cp[i]}</td>
                      <td style={{ padding: '12px', textAlign: 'center' }}>{results.patientDetails.min[i]}</td>
                      <td style={{ padding: '12px', textAlign: 'center', fontFamily: 'monospace', fontSize: '12px' }}>{results.patientDetails.iaRange[i]}</td>
                      <td style={{ padding: '12px', textAlign: 'center' }}>{results.patientDetails.iaFinal[i]}</td>
                      <td style={{ padding: '12px', textAlign: 'center' }}>{results.patientDetails.arrivalTimes[i]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Simulation Metrics */}
            <div style={{ 
              background: 'white',
              borderRadius: '12px',
              padding: '25px',
              marginBottom: '30px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              border: '2px solid #e0e0e0'
            }}>
              <h2 style={{ 
                color: '#444', 
                marginBottom: '20px',
                paddingBottom: '10px',
                borderBottom: '2px solid #e0e0e0'
              }}>
                Simulation Metrics
              </h2>
              <div style={{ 
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '20px'
              }}>
                <div>
                  <div style={{ 
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    padding: '15px',
                    borderRadius: '8px',
                    color: 'white',
                    marginBottom: '15px'
                  }}>
                    <h3 style={{ margin: '0 0 10px 0', fontSize: '1.1rem' }}>Time Metrics</h3>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span>Avg Waiting Time:</span>
                      <span style={{ fontWeight: '600' }}>{results.metrics.avgWT.toFixed(2)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span>Avg Response Time:</span>
                      <span style={{ fontWeight: '600' }}>{results.metrics.avgRT.toFixed(2)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span>Avg Turnaround Time:</span>
                      <span style={{ fontWeight: '600' }}>{results.metrics.avgTAT.toFixed(2)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Avg Service Time:</span>
                      <span style={{ fontWeight: '600' }}>{results.metrics.avgST.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
                <div>
                  <div style={{ 
                    background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                    padding: '15px',
                    borderRadius: '8px',
                    color: 'white',
                    marginBottom: '15px'
                  }}>
                    <h3 style={{ margin: '0 0 10px 0', fontSize: '1.1rem' }}>Server Metrics</h3>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span>Overall Utilization:</span>
                      <span style={{ fontWeight: '600' }}>{results.metrics.overallUtilization.toFixed(2)}%</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>Server Count:</span>
                      <span style={{ 
                        background: 'white',
                        color: '#f5576c',
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontWeight: '600',
                        fontSize: '14px'
                      }}>
                        {server} Servers
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Graphs Section */}
            <div style={{ marginBottom: '30px' }}>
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
                gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
                gap: '25px'
              }}>
                {[
                  { 
                    component: <Graph
                      title="Interarrival Times"
                      labels={results.patientDetails.serviceTimes.map((_, i) => `P${i + 1}`)}
                      data={results.patientDetails.iaFinal}
                      type="line"
                    />,
                    color: '#667eea'
                  },
                  { 
                    component: <Graph
                      title="Arrival Times"
                      labels={results.patientDetails.serviceTimes.map((_, i) => `P${i + 1}`)}
                      data={results.patientDetails.arrivalTimes}
                      type="bar"
                    />,
                    color: '#764ba2'
                  },
                  { 
                    component: <Graph
                      title="Waiting Times"
                      labels={results.patientDetails.serviceTimes.map((_, i) => `P${i + 1}`)}
                      data={results.patientDetails.Waiting_Time}
                      type="line"
                    />,
                    color: '#f093fb'
                  },
                  { 
                    component: <Graph
                      title="Turnaround Times"
                      labels={results.patientDetails.serviceTimes.map((_, i) => `P${i + 1}`)}
                      data={results.patientDetails.Turnaround_Time}
                      type="bar"
                    />,
                    color: '#f5576c'
                  },
                  { 
                    component: <Graph
                      title="Response Times"
                      labels={results.patientDetails.serviceTimes.map((_, i) => `P${i + 1}`)}
                      data={results.patientDetails.Response_Time}
                      type="line"
                    />,
                    color: '#4facfe'
                  },
                  { 
                    component: <Graph
                      title="Server Utilization"
                      labels={results.serverUtilization.map(u => `Server ${u.server}`)}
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
                    borderTop: `5px solid ${item.color}`
                  }}>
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
            
            div[style*="gridTemplateColumns"] {
              gridTemplateColumns: 1fr;
            }
            
            div[style*="gridTemplateColumns: repeat(auto-fit, minmax(400px, 1fr))"] {
              gridTemplateColumns: 1fr;
            }
            
            table {
              font-size: 12px;
            }
            
            th, td {
              padding: 8px !important;
            }
          }
        `}
      </style>
    </div>
  );
}

export default MultiServerSimulation;
