import { NextResponse } from 'next/server';

export async function GET() {
  // Simulating live drone telemetry data
  const telemetry = {
    altitude: Math.floor(120 + Math.random() * 10), // Hovering ~120m
    speed: Math.floor(15 + Math.random() * 3),      // Speed in m/s
    battery: 82,                                    // 82% battery
    payload: 440,                                   // 440kg of water
    temp: Math.floor(65 + Math.random() * 5),       // Motor temp
    status: "Nominal - En Route",
  };

  return NextResponse.json(telemetry);
}