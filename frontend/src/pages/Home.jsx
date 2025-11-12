import React from "react";
import Feed from "../components/Feed";




export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-all duration-300 flex flex-col items-center justify-start">
      <Feed />
    </div>
  );
}
