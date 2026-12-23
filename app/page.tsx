"use client";
import { useRef } from "react";

export default function Home() {
  const containerRef = useRef<HTMLElement | null>(null);
  
  return (
    <main
      className="relative w-screen h-screen overflow-hidden select-none"
      style={{ background: "#f1efe7" }}
      ref={containerRef}
    >
      <div>
        <h1>HOME</h1>
      </div>
    </main>
  );
}
