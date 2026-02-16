"use client";
import { useEffect, useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Download, AlertTriangle, Activity } from "lucide-react";

export default function Dashboard() {
  const [data, setData] = useState<any>(null);
  const [payloadDropped, setPayloadDropped] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [missionTime, setMissionTime] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Mission Timer
  useEffect(() => {
    const timer = setInterval(() => setMissionTime(prev => prev + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    return new Date(seconds * 1000).toISOString().substring(11, 19);
  };

  // Auto-scroll logs
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  // Data Fetching
  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch("/api/telemetry");
      const json = await res.json();
      setData(json);
      
      if (!payloadDropped) {
        const time = new Date().toLocaleTimeString();
        setLogs(prev => [...prev.slice(-15), `[${time}] SYS_UPDATE: Telemetry sync. Alt: ${json.altitude}m | Speed: ${json.speed}m/s`]);
      }
    };
    
    fetchData(); 
    const interval = setInterval(fetchData, 2000);
    return () => clearInterval(interval);
  }, [payloadDropped]);

  const handleDrop = () => {
    setPayloadDropped(true);
    const time = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, `[${time}] CRITICAL: EMERGENCY PAYLOAD RELEASE TRIGGERED.`, `[${time}] STATUS: PAYLOAD EMPTY. INITIATING RTB PROTOCOL.`]);
  };

  const exportPDF = () => {
    window.print();
  };

  if (!data) return <div className="p-10 text-slate-400 bg-slate-950 min-h-screen flex items-center justify-center font-mono">Establishing secure uplink to Alpha Unit...</div>;

  const displayPayload = payloadDropped ? 0 : data.payload;
  const displayStatus = payloadDropped ? "PAYLOAD DEPLOYED - RTB" : data.status;
  const statusColor = payloadDropped 
    ? "bg-red-500/10 text-red-400 border-red-500/20 animate-pulse" 
    : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";

  return (
    // Added a premium radial gradient background that looks incredible in dark mode
    <main className="p-10 bg-slate-950 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(30,64,175,0.15),rgba(255,255,255,0))] min-h-screen text-slate-50 font-sans print:bg-white print:text-black">
      
      {/* Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 border-b border-slate-800 pb-6 print:border-gray-300">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3 print:text-black">
            <Activity className="text-blue-500 print:text-black" />
            Wildfire Ops Center
          </h1>
          <p className="text-slate-400 mt-1 print:text-gray-600">Heavy-Lift UAV / Alpha Unit / Mission ID: WLD-0992</p>
          <p className="text-blue-400 font-mono mt-2 text-sm font-bold print:text-gray-800">MET: T+ {formatTime(missionTime)}</p>
        </div>
        
        <div className="flex items-center gap-4 mt-4 md:mt-0">
          <Badge variant="outline" className={`px-4 py-1 text-sm font-bold uppercase tracking-wider ${statusColor} print:border-black print:text-black`}>
            {displayStatus}
          </Badge>
          
          {/* Action Buttons - These will be hidden when exported to PDF! */}
          <div className="flex gap-2 print:hidden">
            <Button 
              onClick={exportPDF}
              variant="outline"
              className="font-bold border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800"
            >
              <Download className="w-4 h-4 mr-2" />
              EXPORT REPORT
            </Button>

            <Button 
              onClick={handleDrop} 
              disabled={payloadDropped}
              variant={payloadDropped ? "secondary" : "destructive"}
              className="font-bold tracking-widest shadow-lg shadow-red-900/20"
            >
              <AlertTriangle className="w-4 h-4 mr-2" />
              {payloadDropped ? "PAYLOAD EMPTY" : "EMERGENCY DROP"}
            </Button>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-sm print:bg-white print:border-gray-300 print:shadow-none">
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-slate-400 print:text-gray-500">Altitude (AGL)</CardTitle></CardHeader>
          <CardContent><div className="text-4xl font-bold text-white print:text-black">{data.altitude} <span className="text-lg text-slate-500">m</span></div></CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-sm print:bg-white print:border-gray-300 print:shadow-none">
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-slate-400 print:text-gray-500">Airspeed</CardTitle></CardHeader>
          <CardContent><div className="text-4xl font-bold text-white print:text-black">{data.speed} <span className="text-lg text-slate-500">m/s</span></div></CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-sm print:bg-white print:border-gray-300 print:shadow-none">
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-slate-400 print:text-gray-500">Motor Temp</CardTitle></CardHeader>
          <CardContent><div className="text-4xl font-bold text-orange-400 print:text-black">{data.temp} <span className="text-lg text-orange-400/50 print:text-gray-500">°C</span></div></CardContent>
        </Card>

        <Card className={`bg-slate-900/50 border-slate-800 backdrop-blur-sm transition-all duration-500 print:bg-white print:border-gray-300 print:shadow-none ${payloadDropped ? 'border-red-900/50 bg-red-950/20 print:border-red-500' : ''}`}>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-slate-400 print:text-gray-500">Water Payload</CardTitle></CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-blue-400 mb-4 print:text-black">{displayPayload} <span className="text-lg text-blue-400/50 print:text-gray-500">kg</span></div>
            <Progress value={payloadDropped ? 0 : 100} className="h-2 bg-slate-800 [&>div]:bg-blue-500 transition-all duration-1000 print:bg-gray-200 print:[&>div]:bg-black" />
          </CardContent>
        </Card>
      </div>

      {/* Terminal Log */}
      <Card className="bg-black/80 border-slate-800 font-mono text-sm print:bg-white print:border-gray-300 print:shadow-none">
        <CardHeader className="pb-2 border-b border-slate-800 bg-slate-900/50 print:bg-gray-100 print:border-gray-300">
          <CardTitle className="text-xs font-bold text-slate-500 uppercase tracking-widest print:text-black">Post-Mission System Log</CardTitle>
        </CardHeader>
        <CardContent 
          ref={scrollRef}
          className="h-64 overflow-y-auto p-4 flex flex-col gap-1 text-slate-400 print:text-black print:h-auto print:overflow-visible"
        >
          {logs.map((log, i) => (
            <div key={i} className={`${log.includes('CRITICAL') || log.includes('EMPTY') ? 'text-red-400 font-bold print:text-red-600' : ''}`}>
              {log}
            </div>
          ))}
        </CardContent>
      </Card>

    </main>
  );
}